
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { slugify } from "../utils/slugify.js";
import { createPackageSchema } from "../validators/package.validator.js";

const collectionName = "packages";

const getPackagesCollection = () =>
  getDB().collection(collectionName);

const validateCategory = async (categoryId) => {
  if (!ObjectId.isValid(categoryId)) {
    const error = new Error("Invalid category ID.");
    error.status = 400;
    throw error;
  }

  const category = await getDB().collection("categories").findOne({
    _id: new ObjectId(categoryId),
    isActive: true,
  });

  if (!category) {
    const error = new Error("Active category not found.");
    error.status = 400;
    throw error;
  }
};

const createUniqueSlug = (name) =>
  `${slugify(name)}-${new ObjectId().toString().slice(-6)}`;

export const getAllActivePackages = async ({
  search = "",
  category = "",
  minPrice,
  maxPrice,
  sort = "newest",
  page = 1,
  limit = 9,
} = {}) => {
  const filter = { isActive: true };

  if (search.trim()) {
    const escaped = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.name = {
      $regex: escaped,
      $options: "i",
    };
  }

  if (category && ObjectId.isValid(category)) {
    filter.categoryId = new ObjectId(category);
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerPerson = {};

    if (minPrice !== undefined) {
      filter.pricePerPerson.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      filter.pricePerPerson.$lte = maxPrice;
    }
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    "price-low": { pricePerPerson: 1 },
    "price-high": { pricePerPerson: -1 },
  };

  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(30, Math.max(1, Number(limit) || 9));
  const skip = (currentPage - 1) * pageLimit;

  const collection = getPackagesCollection();

  const [packages, total] = await Promise.all([
    collection
      .find(filter)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip(skip)
      .limit(pageLimit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    packages,
    total,
    page: currentPage,
    limit: pageLimit,
    totalPages: Math.ceil(total / pageLimit),
  };
};

export const getPackageById = async (id) => {
  if (!ObjectId.isValid(id)) return null;

  return getPackagesCollection().findOne({
    _id: new ObjectId(id),
    isActive: true,
  });
};

export const getManagerPackages = async (managerId) => {
  return getPackagesCollection()
    .find({ managerId, isActive: true })
    .sort({ createdAt: -1 })
    .toArray();
};

export const createPackage = async (data, managerId) => {
  const db = getDB();

  await validateCategory(data.categoryId);

  const packageData = {
    ...data,
    slug: createUniqueSlug(data.name),
    categoryId: new ObjectId(data.categoryId),
    managerId,
    isActive: true,
    averageRating: 0,
    totalReviews: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db
    .collection(collectionName)
    .insertOne(packageData);

  return {
    _id: result.insertedId,
    ...packageData,
  };
};

export const updatePackage = async (id, data, managerId) => {
  if (!ObjectId.isValid(id)) return null;

  const collection = getPackagesCollection();
  const packageId = new ObjectId(id);

  const existingPackage = await collection.findOne({
    _id: packageId,
    managerId,
    isActive: true,
  });

  if (!existingPackage) return null;

  const mergedData = {
    ...existingPackage,
    ...data,
  };

  const validation = createPackageSchema.safeParse({
    name: mergedData.name,
    description: mergedData.description,
    categoryId: String(mergedData.categoryId),
    pricePerPerson: mergedData.pricePerPerson,
    minGuests: mergedData.minGuests,
    maxGuests: mergedData.maxGuests,
    images: mergedData.images,
    menuItems: mergedData.menuItems,
  });

  if (!validation.success) {
    const error = new Error("Package update validation failed.");
    error.status = 400;
    error.details = validation.error.issues;
    throw error;
  }

  if (data.categoryId !== undefined) {
    await validateCategory(data.categoryId);
  }

  const updates = {
    ...data,
    ...(data.categoryId !== undefined
      ? { categoryId: new ObjectId(data.categoryId) }
      : {}),
    ...(data.name !== undefined
      ? { slug: createUniqueSlug(data.name) }
      : {}),
    updatedAt: new Date(),
  };

  await collection.updateOne(
    {
      _id: packageId,
      managerId,
      isActive: true,
    },
    { $set: updates }
  );

  return collection.findOne({ _id: packageId });
};

export const deactivatePackage = async (id, managerId) => {
  if (!ObjectId.isValid(id)) return false;

  const result = await getPackagesCollection().updateOne(
    {
      _id: new ObjectId(id),
      managerId,
      isActive: true,
    },
    {
      $set: {
        isActive: false,
        updatedAt: new Date(),
      },
    }
  );

  return result.matchedCount > 0;
};

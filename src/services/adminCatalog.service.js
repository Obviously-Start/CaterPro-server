
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const createError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all categories, including inactive ones
export const getAdminCategories = async ({
  search = "",
  status = "",
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { name: regex },
      { description: regex },
    ];
  }

  const collection = getDB().collection("categories");
  const skip = (page - 1) * limit;

  const [categories, total] = await Promise.all([
    collection.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    categories,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    },
  };
};

// Get all packages, including inactive ones
export const getAdminPackages = async ({
  search = "",
  status = "",
  categoryId = "",
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  if (categoryId) {
    if (!ObjectId.isValid(categoryId)) {
      throw createError("Invalid category ID.");
    }

    filter.categoryId = new ObjectId(categoryId);
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { name: regex },
      { description: regex },
    ];
  }

  const collection = getDB().collection("packages");
  const skip = (page - 1) * limit;

  const [packages, total] = await Promise.all([
    collection.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    packages,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    },
  };
};

// Activate or deactivate category
export const updateCategoryVisibility = async (id, isActive) => {
  if (!ObjectId.isValid(id)) {
    throw createError("Invalid category ID.");
  }

  const result = await getDB().collection("categories").updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        isActive,
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) {
    throw createError("Category not found.", 404);
  }

  return { id, isActive };
};

// Activate or deactivate package
export const updatePackageVisibility = async (id, isActive) => {
  if (!ObjectId.isValid(id)) {
    throw createError("Invalid package ID.");
  }

  const result = await getDB().collection("packages").updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        isActive,
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) {
    throw createError("Package not found.", 404);
  }

  return { id, isActive };
};

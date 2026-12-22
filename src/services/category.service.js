
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { slugify } from "../utils/slugify.js";

const collectionName = "categories";

export const getAllActiveCategories = async () => {
  const db = getDB();

  return db
    .collection(collectionName)
    .find({ isActive: true })
    .sort({ name: 1 })
    .toArray();
};

export const getCategoryById = async (id) => {
  const db = getDB();

  if (!ObjectId.isValid(id)) {
    return null;
  }

  return db.collection(collectionName).findOne({
    _id: new ObjectId(id),
    isActive: true,
  });
};

export const createCategory = async (data) => {
  const db = getDB();

  const category = {
    name: data.name,
    slug: slugify(data.name),
    description: data.description || "",
    image: data.image || "",
    isActive: data.isActive ?? true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  if (!category.slug) {
    const error = new Error("Invalid category name.");
    error.status = 400;
    throw error;
  }

  const result = await db.collection(collectionName).insertOne(category);

  return {
    _id: result.insertedId,
    ...category,
  };
};

export const updateCategory = async (id, data) => {
  const db = getDB();

  if (!ObjectId.isValid(id)) {
    return null;
  }

  const updates = {
    ...data,
    updatedAt: new Date(),
  };

  if (data.name !== undefined) {
    updates.slug = slugify(data.name);

    if (!updates.slug) {
      const error = new Error("Invalid category name.");
      error.status = 400;
      throw error;
    }
  }

  await db.collection(collectionName).updateOne(
    { _id: new ObjectId(id) },
    { $set: updates }
  );

  return db.collection(collectionName).findOne({
    _id: new ObjectId(id),
  });
};

export const deleteCategory = async (id) => {
  const db = getDB();

  if (!ObjectId.isValid(id)) {
    return null;
  }

  const result = await db.collection(collectionName).updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        isActive: false,
        updatedAt: new Date(),
      },
    }
  );

  return result.matchedCount > 0;
};

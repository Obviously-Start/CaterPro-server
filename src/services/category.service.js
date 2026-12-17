import { getDB } from "../config/db.js";

export const getAllActiveCategories = async () => {
  const db = getDB();

  const categories = await db
    .collection("categories")
    .find({ isActive: true })
    .sort({ name: 1 })
    .toArray();

  return categories;
};
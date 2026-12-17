import { getAllActiveCategories } from "../services/category.service.js";

export const getCategories = async (req, res, next) => {
  try {
    const categories = await getAllActiveCategories();

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully.",
      total: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};
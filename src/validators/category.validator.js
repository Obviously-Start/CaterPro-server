
import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(50, "Category name cannot exceed 50 characters."),

  description: z
    .string()
    .trim()
    .max(300, "Description cannot exceed 300 characters.")
    .optional(),

  image: z
    .string()
    .trim()
    .url("Invalid image URL.")
    .optional(),

  isActive: z.boolean().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

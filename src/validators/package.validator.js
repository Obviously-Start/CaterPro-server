
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID.");

const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Menu item name is required.")
    .max(100),

  description: z
    .string()
    .trim()
    .max(300)
    .optional(),

  category: z
    .string()
    .trim()
    .min(2)
    .max(50),

  image: z
    .string()
    .trim()
    .url("Invalid menu image URL.")
    .optional(),
});

export const createPackageSchema = z
  .object({
    name: z.string().trim().min(3).max(100),

    description: z.string().trim().min(20).max(2000),

    categoryId: objectIdSchema,

    pricePerPerson: z.number().positive(),

    minGuests: z.number().int().min(1),

    maxGuests: z.number().int().min(1),

    images: z.array(z.string().url()).min(1).max(10),

    menuItems: z.array(menuItemSchema).min(1),

    isActive: z.boolean().optional(),
  })
  .refine((data) => data.maxGuests >= data.minGuests, {
    message: "Maximum guests must be greater than or equal to minimum guests.",
    path: ["maxGuests"],
  });

export const updatePackageSchema = createPackageSchema
  .partial()
  .refine(
    (data) =>
      data.minGuests === undefined ||
      data.maxGuests === undefined ||
      data.maxGuests >= data.minGuests,
    {
      message: "Maximum guests must be greater than or equal to minimum guests.",
      path: ["maxGuests"],
    }
  );

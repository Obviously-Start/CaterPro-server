
import { z } from "zod";

export const createReviewSchema = z.object({
  bookingId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid booking ID."),

  rating: z
    .number()
    .int()
    .min(1)
    .max(5),

  comment: z
    .string()
    .trim()
    .min(5)
    .max(1000),
});

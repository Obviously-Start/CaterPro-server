
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID.");

export const createBookingSchema = z.object({
  packageId: objectIdSchema,

  eventType: z
    .string()
    .trim()
    .min(2)
    .max(60),

  eventDate: z
    .string()
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Invalid event date."
    ),

  location: z
    .string()
    .trim()
    .min(5)
    .max(300),

  guestCount: z
    .number()
    .int()
    .min(1),

  specialRequests: z
    .string()
    .trim()
    .max(1000)
    .optional(),
});

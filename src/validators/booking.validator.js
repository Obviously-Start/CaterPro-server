
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid package ID.");

export const createBookingSchema = z.object({
  packageId: objectIdSchema,

  eventType: z.enum([
    "Wedding",
    "Corporate",
    "Birthday",
    "Outdoor",
    "Family",
    "Other",
  ]),

  eventDate: z.coerce.date(),

  eventLocation: z
    .string()
    .trim()
    .min(5)
    .max(300),

  guestCount: z.number().int().min(1),

  specialRequests: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .default(""),
}).strict().refine(
  (data) => data.eventDate > new Date(),
  {
    message: "Event date must be in the future.",
    path: ["eventDate"],
  }
);

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    "Preparation",
    "In Progress",
    "Completed",
  ]),
}).strict();

export const bookingDecisionSchema = z.object({
  decision: z.enum(["Accepted", "Rejected"]),
}).strict();

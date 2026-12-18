
import { z } from "zod";

export const createPaymentSchema = z.object({
  bookingId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid booking ID."),
});

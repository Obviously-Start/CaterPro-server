
import { z } from "zod";

export const managerApplicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(3, "Business name must be at least 3 characters.")
    .max(100),

  phone: z
    .string()
    .trim()
    .min(8, "Enter a valid phone number.")
    .max(20),

  businessAddress: z
    .string()
    .trim()
    .min(5)
    .max(300),

  description: z
    .string()
    .trim()
    .min(20)
    .max(1000),
}).strict();

export const managerDecisionSchema = z.object({
  decision: z.enum(["Approved", "Rejected"]),
  adminNote: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default(""),
}).strict();

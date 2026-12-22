
import { z } from "zod";

export const updateVisibilitySchema = z.object({
  isActive: z.boolean(),
}).strict();

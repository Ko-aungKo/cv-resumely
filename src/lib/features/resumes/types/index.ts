import { z } from "zod";
import type { createResumeSchema, updateResumeSchema } from "../schemas/index.js";

export type CreateResumePayload = z.infer<typeof createResumeSchema>;
export type UpdateResumePayload = z.infer<typeof updateResumeSchema>;

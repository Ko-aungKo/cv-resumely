import { z } from "zod";
import { loginSchema, registerSchema } from "../schemas/index.js";

export type LoginCredentials = z.infer<typeof loginSchema>;
export type RegisterPayload = z.infer<typeof registerSchema>;

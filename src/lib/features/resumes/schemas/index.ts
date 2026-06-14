import { z } from "zod";

export const createResumeSchema = z.object({
	title: z
		.string()
		.min(1, "Title is required.")
		.max(255, "Title cannot exceed 255 characters."),
	description: z
		.string()
		.max(1000, "Description cannot exceed 1000 characters.")
		.optional()
		.or(z.literal("")),
	template: z
		.string()
		.min(1, "Please select a template."),
	settings: z.record(z.string(), z.any()).optional()
});

export const updateResumeSchema = z.object({
	title: z
		.string()
		.min(1, "Title is required.")
		.max(255, "Title cannot exceed 255 characters."),
	description: z
		.string()
		.max(1000, "Description cannot exceed 1000 characters.")
		.optional()
		.or(z.literal("")),
	template: z
		.string()
		.min(1, "Please select a template."),
	is_published: z.boolean().optional(),
	settings: z.record(z.string(), z.any()).optional()
});

export type CreateResumeSchema = typeof createResumeSchema;
export type UpdateResumeSchema = typeof updateResumeSchema;

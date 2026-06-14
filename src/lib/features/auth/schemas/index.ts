import { z } from "zod";

export const loginSchema = z.object({
	email: z
		.string()
		.min(1, "Email is required.")
		.email("Please enter a valid email address."),
	password: z
		.string()
		.min(1, "Password is required.")
		.min(8, "Password must be at least 8 characters long.")
});

export const registerSchema = z
	.object({
		name: z
			.string()
			.min(1, "Name is required.")
			.min(2, "Name must be at least 2 characters long."),
		email: z
			.string()
			.min(1, "Email is required.")
			.email("Please enter a valid email address."),
		password: z
			.string()
			.min(1, "Password is required.")
			.min(8, "Password must be at least 8 characters long."),
		password_confirmation: z
			.string()
			.min(1, "Password confirmation is required.")
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: "Passwords do not match.",
		path: ["password_confirmation"]
	});

export type LoginSchema = typeof loginSchema;
export type RegisterSchema = typeof registerSchema;

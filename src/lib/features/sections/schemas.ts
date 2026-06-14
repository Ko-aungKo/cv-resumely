import { z } from "zod";

// Personal Info Section Schema
export const personalInfoSchema = z.object({
	fullName: z.string().min(2, "Full name is required."),
	email: z.string().email("Please enter a valid email address.").optional().or(z.literal("")),
	phone: z.string().optional().or(z.literal("")),
	location: z.string().optional().or(z.literal("")),
	website: z.string().url("Please enter a valid URL.").optional().or(z.literal("")),
	linkedin: z.string().url("Please enter a valid URL.").optional().or(z.literal("")),
	github: z.string().url("Please enter a valid URL.").optional().or(z.literal(""))
});

// Summary Section Schema
export const summarySchema = z.object({
	text: z.string().min(10, "Summary must be at least 10 characters long.")
});

// Experience Item Schema
export const experienceItemSchema = z.object({
	company: z.string().min(1, "Company name is required."),
	position: z.string().min(1, "Job title/position is required."),
	location: z.string().optional().or(z.literal("")),
	startDate: z.string().min(1, "Start date is required."),
	endDate: z.string().optional().or(z.literal("")), // empty if current
	isCurrent: z.boolean().default(false),
	description: z.string().optional().or(z.literal(""))
});

// Education Item Schema
export const educationItemSchema = z.object({
	institution: z.string().min(1, "Institution name is required."),
	degree: z.string().min(1, "Degree or certificate is required."),
	fieldOfStudy: z.string().optional().or(z.literal("")),
	location: z.string().optional().or(z.literal("")),
	startDate: z.string().min(1, "Start date is required."),
	endDate: z.string().optional().or(z.literal("")),
	isCurrent: z.boolean().default(false),
	description: z.string().optional().or(z.literal(""))
});

// Skill Item Schema
export const skillItemSchema = z.object({
	name: z.string().min(1, "Skill name is required."),
	level: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional()
});

// Base Section Schema
export const sectionBaseSchema = z.object({
	title: z.string().min(2, "Section title must be at least 2 characters long.").max(100),
	type: z.enum(["personal_info", "summary", "experience", "education", "skills", "languages", "projects", "custom"]),
	sort_order: z.number().int().nonnegative().default(0)
});

export type PersonalInfoValues = z.infer<typeof personalInfoSchema>;
export type SummaryValues = z.infer<typeof summarySchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type SkillItem = z.infer<typeof skillItemSchema>;
export type SectionBaseValues = z.infer<typeof sectionBaseSchema>;

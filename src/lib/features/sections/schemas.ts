import { z } from "zod";

// Profile Section Content Schema
export const profileSectionSchema = z.object({
	summary: z.string().min(1, "Summary is required.")
});

// Experience Item Schema
export const experienceItemSchema = z.object({
	company: z.string().min(1, "Company name is required."),
	position: z.string().min(1, "Job title/position is required."),
	location: z.string().optional().or(z.literal("")),
	start_date: z.string().optional().or(z.literal("")),
	end_date: z.string().optional().or(z.literal("")), // empty if current
	is_current: z.boolean().default(false),
	description: z.string().optional().or(z.literal(""))
});

// Experience Section Content Schema
export const experienceSectionSchema = z.object({
	items: z.array(experienceItemSchema)
});

// Education Item Schema
export const educationItemSchema = z.object({
	school: z.string().min(1, "School/Institution name is required."),
	degree: z.string().min(1, "Degree or certificate is required."),
	field_of_study: z.string().optional().or(z.literal("")),
	location: z.string().optional().or(z.literal("")),
	start_date: z.string().optional().or(z.literal("")),
	end_date: z.string().optional().or(z.literal("")),
	is_current: z.boolean().default(false),
	description: z.string().optional().or(z.literal(""))
});

// Education Section Content Schema
export const educationSectionSchema = z.object({
	items: z.array(educationItemSchema)
});

// Project Item Schema
export const projectItemSchema = z.object({
	name: z.string().min(1, "Project name is required."),
	role: z.string().optional().or(z.literal("")),
	start_date: z.string().optional().or(z.literal("")),
	end_date: z.string().optional().or(z.literal("")),
	description: z.string().optional().or(z.literal("")),
	url: z.string().url("Please enter a valid URL.").optional().or(z.literal(""))
});

// Projects Section Content Schema
export const projectsSectionSchema = z.object({
	items: z.array(projectItemSchema)
});

// Certification Item Schema
export const certificationItemSchema = z.object({
	name: z.string().min(1, "Certification name is required."),
	issuer: z.string().min(1, "Issuer is required."),
	date: z.string().optional().or(z.literal("")),
	url: z.string().url("Please enter a valid URL.").optional().or(z.literal(""))
});

// Certifications Section Content Schema
export const certificationsSectionSchema = z.object({
	items: z.array(certificationItemSchema)
});

// Skill Schema (Skills section holds array of string tags)
export const skillsSectionSchema = z.object({
	skills: z.array(z.string())
});

// Language Item Schema
export const languageItemSchema = z.object({
	language: z.string().min(1, "Language is required."),
	proficiency: z.string().min(1, "Proficiency level is required.")
});

// Languages Section Content Schema
export const languagesSectionSchema = z.object({
	languages: z.array(languageItemSchema)
});

// Custom Section Content Schema
export const customSectionSchema = z.object({
	title: z.string().min(1, "Section title is required."),
	description: z.string().min(1, "Section description is required.")
});

export type ProfileValues = z.infer<typeof profileSectionSchema>;
export type ExperienceItemValues = z.infer<typeof experienceItemSchema>;
export type ExperienceSectionValues = z.infer<typeof experienceSectionSchema>;
export type EducationItemValues = z.infer<typeof educationItemSchema>;
export type EducationSectionValues = z.infer<typeof educationSectionSchema>;
export type ProjectItemValues = z.infer<typeof projectItemSchema>;
export type ProjectsSectionValues = z.infer<typeof projectsSectionSchema>;
export type CertificationItemValues = z.infer<typeof certificationItemSchema>;
export type CertificationsSectionValues = z.infer<typeof certificationsSectionSchema>;
export type SkillsSectionValues = z.infer<typeof skillsSectionSchema>;
export type LanguageItemValues = z.infer<typeof languageItemSchema>;
export type LanguagesSectionValues = z.infer<typeof languagesSectionSchema>;
export type CustomSectionValues = z.infer<typeof customSectionSchema>;

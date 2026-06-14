export interface User {
	id: string; // UUID
	name: string;
	email: string;
	created_at: string;
	updated_at: string;
}

export type SectionType = 
	| "profile"
	| "experience"
	| "education"
	| "skills"
	| "projects"
	| "certifications"
	| "languages"
	| "custom";

export interface Resume {
	id: string; // UUID
	user_id: string;
	title: string;
	description: string | null;
	template: string; // template key (e.g. modern, classic)
	is_published: boolean;
	settings: Record<string, any> | null;
	created_at: string;
	updated_at: string;
	sections?: ResumeSection[];
}

export interface ResumeSection {
	id: string; // UUID
	resume_id: string;
	type: SectionType;
	content: Record<string, unknown>; // JSON structure based on section type
	position: number;
	created_at: string;
	updated_at: string;
}

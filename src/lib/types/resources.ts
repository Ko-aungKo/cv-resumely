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

export interface ProfileSection {
	id: string;
	resume_id: string;
	type: "profile";
	content: {
		summary: string;
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface SkillsSection {
	id: string;
	resume_id: string;
	type: "skills";
	content: {
		skills: string[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface LanguagesSection {
	id: string;
	resume_id: string;
	type: "languages";
	content: {
		languages: {
			language: string;
			proficiency: string;
		}[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface ExperienceItem {
	company: string;
	position: string;
	location?: string;
	start_date?: string;
	end_date?: string;
	is_current?: boolean;
	description?: string;
}

export interface ExperienceSection {
	id: string;
	resume_id: string;
	type: "experience";
	content: {
		items: ExperienceItem[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface EducationItem {
	school: string;
	degree: string;
	field_of_study?: string;
	location?: string;
	start_date?: string;
	end_date?: string;
	is_current?: boolean;
	description?: string;
}

export interface EducationSection {
	id: string;
	resume_id: string;
	type: "education";
	content: {
		items: EducationItem[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface ProjectItem {
	name: string;
	role?: string;
	start_date?: string;
	end_date?: string;
	description?: string;
	url?: string;
}

export interface ProjectsSection {
	id: string;
	resume_id: string;
	type: "projects";
	content: {
		items: ProjectItem[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface CertificationItem {
	name: string;
	issuer: string;
	date?: string;
	url?: string;
}

export interface CertificationsSection {
	id: string;
	resume_id: string;
	type: "certifications";
	content: {
		items: CertificationItem[];
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export interface CustomSection {
	id: string;
	resume_id: string;
	type: "custom";
	content: {
		title: string;
		description: string;
	};
	position: number;
	created_at: string;
	updated_at: string;
}

export type ResumeSection =
	| ProfileSection
	| SkillsSection
	| LanguagesSection
	| ExperienceSection
	| EducationSection
	| ProjectsSection
	| CertificationsSection
	| CustomSection;

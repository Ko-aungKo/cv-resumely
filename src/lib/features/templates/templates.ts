export interface ResumeTemplate {
	id: string;
	name: string;
	description: string;
	thumbnailUrl: string;
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
	{
		id: "f8d83962-d9b8-4c6e-821f-818a7b420001",
		name: "Minimalist Classic",
		description: "Clean, text-focused, single-column design ideal for traditional industries.",
		thumbnailUrl: "/templates/thumbnails/minimalist.png"
	},
	{
		id: "f8d83962-d9b8-4c6e-821f-818a7b420002",
		name: "Modern Executive",
		description: "Two-column layout with a header bar, accent colors, and skills sidebar.",
		thumbnailUrl: "/templates/thumbnails/modern.png"
	},
	{
		id: "f8d83962-d9b8-4c6e-821f-818a7b420003",
		name: "Creative Minimal",
		description: "Elegant typography and generous whitespace for designers and creatives.",
		thumbnailUrl: "/templates/thumbnails/creative.png"
	}
];

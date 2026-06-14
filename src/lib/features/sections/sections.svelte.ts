import { api } from "$lib/api/client.js";
import type { ResumeSection } from "$lib/types/resources.js";
import { resumesStore } from "../resumes/stores/resumes.svelte.js";

class SectionsStore {
	#isLoading = $state<boolean>(false);
	#error = $state<string | null>(null);

	get isLoading(): boolean {
		return this.#isLoading;
	}

	get error(): string | null {
		return this.#error;
	}

	public async create(resumeId: string, payload: Record<string, unknown>): Promise<ResumeSection> {
		this.#isLoading = true;
		this.#error = null;
		try {
			const newSection = await api.post<ResumeSection>(`/api/resumes/${resumeId}/sections`, payload);
			
			// Refresh active resume state to include the new section
			if (resumesStore.activeResume && resumesStore.activeResume.id === resumeId) {
				const currentSections = resumesStore.activeResume.sections || [];
				resumesStore.activeResume.sections = [...currentSections, newSection].sort(
					(a: ResumeSection, b: ResumeSection) => a.position - b.position
				);
			}
			
			return newSection;
		} catch (err) {
			this.#error = err instanceof Error ? err.message : "Failed to create section.";
			throw err;
		} finally {
			this.#isLoading = false;
		}
	}

	public async update(resumeId: string, sectionId: string, payload: Record<string, unknown>): Promise<ResumeSection> {
		this.#isLoading = true;
		this.#error = null;
		try {
			const updatedSection = await api.put<ResumeSection>(`/api/sections/${sectionId}`, payload);
			
			// Update active resume sections list
			if (resumesStore.activeResume && resumesStore.activeResume.id === resumeId && resumesStore.activeResume.sections) {
				resumesStore.activeResume.sections = resumesStore.activeResume.sections
					.map((s: ResumeSection) => (s.id === sectionId ? updatedSection : s))
					.sort((a: ResumeSection, b: ResumeSection) => a.position - b.position);
			}

			return updatedSection;
		} catch (err) {
			this.#error = err instanceof Error ? err.message : "Failed to update section.";
			throw err;
		} finally {
			this.#isLoading = false;
		}
	}

	public async delete(resumeId: string, sectionId: string): Promise<void> {
		this.#isLoading = true;
		this.#error = null;
		try {
			await api.delete(`/api/sections/${sectionId}`);
			
			// Update active resume sections list
			if (resumesStore.activeResume && resumesStore.activeResume.id === resumeId && resumesStore.activeResume.sections) {
				resumesStore.activeResume.sections = resumesStore.activeResume.sections.filter(
					(s: ResumeSection) => s.id !== sectionId
				);
			}
		} catch (err) {
			this.#error = err instanceof Error ? err.message : "Failed to delete section.";
			throw err;
		} finally {
			this.#isLoading = false;
		}
	}

	public async reorder(resumeId: string, sections: { id: string; position: number }[]): Promise<ResumeSection[]> {
		this.#isLoading = true;
		this.#error = null;
		try {
			const response = await api.patch<{ data: ResumeSection[] } | ResumeSection[]>(
				`/api/resumes/${resumeId}/reorder`,
				{ sections }
			);
			
			const updatedSections = Array.isArray(response) ? response : (response as any).data || response;

			// Update active resume sections list
			if (resumesStore.activeResume && resumesStore.activeResume.id === resumeId) {
				resumesStore.activeResume.sections = updatedSections.sort(
					(a: ResumeSection, b: ResumeSection) => a.position - b.position
				);
			}
			
			return updatedSections;
		} catch (err) {
			this.#error = err instanceof Error ? err.message : "Failed to reorder sections.";
			throw err;
		} finally {
			this.#isLoading = false;
		}
	}
}

export const sectionsStore = new SectionsStore();

import { api } from "$lib/api/client.js";
import type { Resume, ResumeSection } from "$lib/types/resources.js";
import {
	fetchResumesRequest,
	fetchResumeByIdRequest,
	createResumeRequest,
	updateResumeRequest,
	deleteResumeRequest,
	duplicateResumeRequest
} from "../services/resumes.js";
import type { CreateResumePayload, UpdateResumePayload } from "../types/index.js";

class ResumesStore {
	#resumes = $state<Resume[]>([]);
	#activeResume = $state<Resume | null>(null);
	#isLoading = $state<boolean>(false);

	get resumes(): Resume[] {
		return this.#resumes;
	}

	get activeResume(): Resume | null {
		return this.#activeResume;
	}

	get isLoading(): boolean {
		return this.#isLoading;
	}

	get totalResumes(): number {
		return this.#resumes.length;
	}

	public async loadResumes(): Promise<void> {
		this.#isLoading = true;
		try {
			this.#resumes = await fetchResumesRequest();
		} catch (error) {
			console.error("Failed to load resumes:", error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	public async loadResume(id: string): Promise<Resume> {
		this.#isLoading = true;
		try {
			const resume = await fetchResumeByIdRequest(id);
			
			// Load sections for this resume
			const sectionsResponse = await api.get<{ data: ResumeSection[] } | ResumeSection[]>(`/api/resumes/${id}/sections`);
			const sections = Array.isArray(sectionsResponse) ? sectionsResponse : (sectionsResponse as any).data || [];
			
			resume.sections = sections.sort((a: ResumeSection, b: ResumeSection) => a.position - b.position);
			this.#activeResume = resume;
			return resume;
		} catch (error) {
			console.error(`Failed to load resume with ID ${id}:`, error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	public async createResume(payload: CreateResumePayload): Promise<Resume> {
		this.#isLoading = true;
		try {
			const newResume = await createResumeRequest(payload);
			this.#resumes = [newResume, ...this.#resumes];
			return newResume;
		} catch (error) {
			console.error("Failed to create resume:", error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	public async updateResume(id: string, payload: UpdateResumePayload): Promise<Resume> {
		this.#isLoading = true;
		try {
			const updatedResume = await updateResumeRequest(id, payload);
			
			// Transfer existing sections to the updated object to prevent state loss
			if (this.#activeResume?.id === id && this.#activeResume.sections) {
				updatedResume.sections = this.#activeResume.sections;
			}

			this.#resumes = this.#resumes.map(r => r.id === id ? { ...r, ...updatedResume } : r);
			if (this.#activeResume?.id === id) {
				this.#activeResume = updatedResume;
			}
			return updatedResume;
		} catch (error) {
			console.error(`Failed to update resume ${id}:`, error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	public async deleteResume(id: string): Promise<void> {
		this.#isLoading = true;
		try {
			await deleteResumeRequest(id);
			this.#resumes = this.#resumes.filter(r => r.id !== id);
			if (this.#activeResume?.id === id) {
				this.#activeResume = null;
			}
		} catch (error) {
			console.error(`Failed to delete resume ${id}:`, error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}

	public async duplicateResume(id: string): Promise<Resume> {
		this.#isLoading = true;
		try {
			const duplicated = await duplicateResumeRequest(id);
			this.#resumes = [duplicated, ...this.#resumes];
			return duplicated;
		} catch (error) {
			console.error(`Failed to duplicate resume ${id}:`, error);
			throw error;
		} finally {
			this.#isLoading = false;
		}
	}
}

export const resumesStore = new ResumesStore();

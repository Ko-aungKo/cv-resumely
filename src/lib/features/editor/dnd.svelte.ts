import { api } from "$lib/api/client.js";
import type { ResumeSection } from "$lib/types/resources.js";

export class DndSectionManager {
	#resumeId: string;
	#sections = $state<ResumeSection[]>([]);
	#isSyncing = $state<boolean>(false);
	#syncError = $state<string | null>(null);

	// Hold a backup for rollback if API save fails
	#backupSections: ResumeSection[] = [];

	constructor(resumeId: string, initialSections: ResumeSection[] = []) {
		this.#resumeId = resumeId;
		// Sort initially by position
		this.#sections = [...initialSections].sort((a, b) => a.position - b.position);
	}

	get sections(): ResumeSection[] {
		return this.#sections;
	}

	get isSyncing(): boolean {
		return this.#isSyncing;
	}

	get syncError(): string | null {
		return this.#syncError;
	}

	/**
	 * Triggered continuously while dragging over the zone.
	 * Updates the local state instantly for smooth rendering (60fps feel).
	 */
	public handleConsider(e: CustomEvent<{ items: ResumeSection[] }>): void {
		this.#sections = e.detail.items;
	}

	/**
	 * Triggered once when the drag operation is completed (dropped).
	 * Finalizes the state and initiates the API call to save order in the background.
	 */
	public async handleFinalize(e: CustomEvent<{ items: ResumeSection[] }>): Promise<void> {
		// Store backup before applying new order
		this.#backupSections = [...this.#sections];
		
		// Apply new order locally
		this.#sections = e.detail.items;
		
		// Update position numbers based on new index positions
		this.#sections = this.#sections.map((section, idx) => ({
			...section,
			position: idx
		}));

		await this.syncOrderWithBackend();
	}

	/**
	 * Persists the reordered section IDs and positions to Laravel Backend API.
	 */
	private async syncOrderWithBackend(): Promise<void> {
		this.#isSyncing = true;
		this.#syncError = null;

		const payload = {
			sections: this.#sections.map((s, idx) => ({
				id: s.id,
				position: idx
			}))
		};

		try {
			// PATCH /api/resumes/{uuid}/reorder
			await api.patch(`/api/resumes/${this.#resumeId}/reorder`, payload);
		} catch (error) {
			console.error("Failed to persist section order:", error);
			this.#syncError = "Failed to save new section order. Reverting changes.";
			
			// Rollback to original order
			this.#sections = [...this.#backupSections];
		} finally {
			this.#isSyncing = false;
		}
	}
}

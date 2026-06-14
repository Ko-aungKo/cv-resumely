<script lang="ts">
	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import { resumesStore } from "../stores/resumes.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import type { Resume } from "$lib/types/resources.js";

	let { open = $bindable(false), resume, onDelete } = $props<{
		open: boolean;
		resume: Resume | null;
		onDelete?: () => void;
	}>();

	let isDeleting = $state(false);

	async function confirmDelete() {
		if (!resume) return;
		isDeleting = true;
		try {
			await resumesStore.deleteResume(resume.id);
			errorStore.addToast("Resume deleted successfully.", "success");
			open = false;
			onDelete?.();
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to delete resume.", "error");
		} finally {
			isDeleting = false;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-[425px]">
		<Dialog.Header>
			<Dialog.Title class="text-xl font-bold text-destructive">Delete Resume</Dialog.Title>
			<Dialog.Description class="text-zinc-500 pt-2">
				Are you sure you want to delete <span class="font-semibold text-zinc-950 dark:text-zinc-50">"{resume?.title}"</span>? 
				This action is permanent and cannot be undone. All resume content and sections will be lost.
			</Dialog.Description>
		</Dialog.Header>

		<Dialog.Footer class="pt-6 gap-2 sm:gap-0">
			<Button
				type="button"
				variant="outline"
				disabled={isDeleting}
				onclick={() => (open = false)}
			>
				Cancel
			</Button>
			<Button
				type="button"
				variant="destructive"
				disabled={isDeleting}
				onclick={confirmDelete}
			>
				{#if isDeleting}
					<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
						<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
					</svg>
					Deleting...
				{:else}
					Delete Resume
				{/if}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

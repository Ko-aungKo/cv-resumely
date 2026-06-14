<script lang="ts">
	import type { Resume } from "$lib/types/resources.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import * as Card from "$lib/components/ui/card/index.js";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
	import { RESUME_TEMPLATES } from "../../templates/templates.js";
	import { resumesStore } from "../stores/resumes.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import { goto } from "$app/navigation";

	let {
		resume,
		onEdit,
		onDelete,
		onDuplicate
	} = $props<{
		resume: Resume;
		onEdit: (resume: Resume) => void;
		onDelete: (resume: Resume) => void;
		onDuplicate?: (resume: Resume) => void;
	}>();

	let isDuplicating = $state(false);

	// Get associated template name
	const templateName = $derived(
		RESUME_TEMPLATES.find(t => t.id === resume.template_id)?.name || "Default Template"
	);

	// Format updated date
	const formattedDate = $derived(
		new Intl.DateTimeFormat("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		}).format(new Date(resume.updated_at))
	);

	async function handleDuplicate() {
		isDuplicating = true;
		try {
			const duplicated = await resumesStore.duplicateResume(resume.id);
			errorStore.addToast(`Duplicated "${resume.title}" successfully.`, "success");
			onDuplicate?.(duplicated);
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to duplicate resume.", "error");
		} finally {
			isDuplicating = false;
		}
	}

	function handleNavigate() {
		goto(`/resumes/${resume.id}`);
	}
</script>

<Card.Root class="group overflow-hidden border-zinc-200 dark:border-zinc-800 hover:border-violet-500/50 hover:shadow-md transition-all duration-300 flex flex-col h-full bg-card">
	<Card.Content class="p-6 flex-1 flex flex-col justify-between">
		<div>
			<div class="flex items-start justify-between gap-4 mb-2">
				<h3 class="font-bold text-lg text-zinc-950 dark:text-zinc-50 group-hover:text-violet-500 transition-colors line-clamp-1">
					{resume.title}
				</h3>
				
				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						<Button variant="ghost" size="icon" class="h-8 w-8 text-zinc-500 hover:text-zinc-900 rounded-md">
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" /></svg>
						</Button>
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="end" class="w-40">
						<DropdownMenu.Item onclick={handleNavigate}>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
							Edit Content
						</DropdownMenu.Item>
						<DropdownMenu.Item onclick={() => onEdit(resume)}>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.43l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.991l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z" /><circle cx="12" cy="12" r="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
							Edit Details
						</DropdownMenu.Item>
						<DropdownMenu.Item onclick={handleDuplicate} disabled={isDuplicating}>
							{#if isDuplicating}
								<svg class="animate-spin -ml-1 mr-2 h-3.5 w-3.5 text-zinc-950 dark:text-zinc-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
								Duplicating...
							{:else}
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376A8.965 8.965 0 0012 12.75c-.179 0-.354.005-.528.016M15.75 17.25c-.062.002-.125.003-.188.003M15.75 17.25h1.125a1.125 1.125 0 001.125-1.125V4.5A1.125 1.125 0 0016.875 3.375h-9.75a1.125 1.125 0 00-1.125 1.125V6.75M8.25 6.75h3" /></svg>
								Duplicate
							{/if}
						</DropdownMenu.Item>
						<DropdownMenu.Separator />
						<DropdownMenu.Item class="text-destructive focus:text-destructive" onclick={() => onDelete(resume)}>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3.5 h-3.5 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
							Delete
						</DropdownMenu.Item>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</div>
			
			<p class="text-zinc-500 text-sm line-clamp-2 mb-4 h-10">
				{resume.description || "No description provided."}
			</p>
		</div>

		<div class="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-900">
			<div class="flex items-center justify-between text-xs">
				<span class="text-zinc-400">Template</span>
				<span class="font-medium text-zinc-700 dark:text-zinc-300">{templateName}</span>
			</div>
			
			<div class="flex items-center justify-between text-xs">
				<span class="text-zinc-400">Last updated</span>
				<span class="text-zinc-500">{formattedDate}</span>
			</div>

			<div class="flex items-center justify-between pt-2">
				<span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium {resume.is_published ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'}">
					<span class="mr-1.5 h-1.5 w-1.5 rounded-full {resume.is_published ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
					{resume.is_published ? 'Published' : 'Draft'}
				</span>
				
				<Button
					variant="ghost"
					size="sm"
					class="text-violet-500 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/30 p-0 h-auto font-semibold text-xs flex items-center gap-1"
					onclick={handleNavigate}
				>
					Edit Content
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
				</Button>
			</div>
		</div>
	</Card.Content>
</Card.Root>

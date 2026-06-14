<script lang="ts">
	import { onMount } from "svelte";
	import { resumesStore } from "$lib/features/resumes/stores/resumes.svelte.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import * as Card from "$lib/components/ui/card/index.js";
	import ResumeCard from "$lib/features/resumes/components/ResumeCard.svelte";
	import CreateResumeDialog from "$lib/features/resumes/components/CreateResumeDialog.svelte";
	import EditResumeDialog from "$lib/features/resumes/components/EditResumeDialog.svelte";
	import DeleteResumeDialog from "$lib/features/resumes/components/DeleteResumeDialog.svelte";
	import type { Resume } from "$lib/types/resources.js";

	let showCreateDialog = $state(false);
	let showEditDialog = $state(false);
	let showDeleteDialog = $state(false);
	let selectedResume = $state<Resume | null>(null);
	let searchQuery = $state("");
	let isFirstLoad = $state(true);

	onMount(async () => {
		try {
			await resumesStore.loadResumes();
		} catch {
			// Handled globally
		} finally {
			isFirstLoad = false;
		}
	});

	// Filtered list based on search query
	const filteredResumes = $derived(
		resumesStore.resumes.filter(resume => 
			resume.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			(resume.description && resume.description.toLowerCase().includes(searchQuery.toLowerCase()))
		)
	);

	function handleEdit(resume: Resume) {
		selectedResume = resume;
		showEditDialog = true;
	}

	function handleDelete(resume: Resume) {
		selectedResume = resume;
		showDeleteDialog = true;
	}
</script>

<svelte:head>
	<title>My Resumes - CVBuilder</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
				My Resumes
			</h1>
			<p class="text-zinc-500 mt-1">
				Manage, duplicate, and configure all your resumes in one place.
			</p>
		</div>
		
		<Button onclick={() => (showCreateDialog = true)} class="shadow-sm">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
			Create Resume
		</Button>
	</div>

	<!-- Controls Bar -->
	{#if resumesStore.resumes.length > 0 || searchQuery !== ""}
		<div class="flex items-center w-full max-w-sm relative">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4 absolute left-3 text-zinc-400"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.604 10.604z" /></svg>
			<Input
				type="text"
				placeholder="Search resumes by title..."
				class="pl-10 w-full"
				bind:value={searchQuery}
			/>
		</div>
	{/if}

	<!-- Resumes Grid -->
	{#if isFirstLoad && resumesStore.isLoading}
		<!-- Skeletons -->
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each [1, 2, 3, 4, 5, 6] as i (i)}
				<Card.Root class="border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col h-48 bg-card animate-pulse">
					<span class="sr-only">Skeleton {i}</span>
					<Card.Content class="p-6 flex flex-col justify-between h-full">
						<div class="space-y-3">
							<div class="h-5 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
							<div class="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded"></div>
							<div class="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
						</div>
						<div class="flex justify-between items-center border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2">
							<div class="h-4 w-1/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
							<div class="h-4 w-1/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
						</div>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>
	{:else if filteredResumes.length > 0}
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredResumes as resume (resume.id)}
				<ResumeCard
					{resume}
					onEdit={handleEdit}
					onDelete={handleDelete}
				/>
			{/each}
		</div>
	{:else if searchQuery !== ""}
		<!-- Search No Results -->
		<Card.Root class="border-zinc-200 dark:border-zinc-800 border-dashed py-12 px-6 flex flex-col items-center justify-center text-center shadow-none bg-zinc-50/50 dark:bg-zinc-950/20">
			<div class="p-3 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-400 mb-4">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.604 10.604z" /></svg>
			</div>
			<h3 class="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1">No resumes match "{searchQuery}"</h3>
			<p class="text-zinc-500 text-sm max-w-sm mb-6">
				Try adjusting your search terms or clear the filter.
			</p>
			<Button variant="outline" onclick={() => (searchQuery = "")}>
				Clear Search
			</Button>
		</Card.Root>
	{:else}
		<!-- Empty State -->
		<Card.Root class="border-zinc-200 dark:border-zinc-800 border-dashed py-12 px-6 flex flex-col items-center justify-center text-center shadow-none bg-zinc-50/50 dark:bg-zinc-950/20">
			<div class="p-3 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-400 mb-4">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
			</div>
			<h3 class="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1">No resumes yet</h3>
			<p class="text-zinc-500 text-sm max-w-sm mb-6">
				Create your first professional resume using one of our high-quality starter templates.
			</p>
			<Button onclick={() => (showCreateDialog = true)}>
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
				Create First Resume
			</Button>
		</Card.Root>
	{/if}
</div>

<!-- Modal Dialogs -->
<CreateResumeDialog bind:open={showCreateDialog} />
<EditResumeDialog bind:open={showEditDialog} resume={selectedResume} />
<DeleteResumeDialog bind:open={showDeleteDialog} resume={selectedResume} />

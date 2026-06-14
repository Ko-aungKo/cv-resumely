<script lang="ts">
	import { onMount } from "svelte";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";
	import { resumesStore } from "$lib/features/resumes/stores/resumes.svelte.js";
	import { Button } from "$lib/components/ui/button/index.js";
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
	let isFirstLoad = $state(true);

	onMount(async () => {
		try {
			await resumesStore.loadResumes();
		} catch {
			// Error is logged/handled by store & toaster
		} finally {
			isFirstLoad = false;
		}
	});

	// Derived stats from store
	const totalCount = $derived(resumesStore.totalResumes);
	const publishedCount = $derived(resumesStore.resumes.filter(r => r.is_published).length);
	const draftCount = $derived(resumesStore.resumes.filter(r => !r.is_published).length);
	const recentResumes = $derived(resumesStore.resumes.slice(0, 3));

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
	<title>Dashboard - CVBuilder</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
				Welcome back, {authStore.user?.name || "User"}
			</h1>
			<p class="text-zinc-500 mt-1">
				Create, edit, and publish your professional resumes.
			</p>
		</div>
		
		<Button onclick={() => (showCreateDialog = true)} class="shadow-sm">
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4 mr-2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
			Create Resume
		</Button>
	</div>

	<!-- Stats Grid -->
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		<!-- Total Resumes -->
		<Card.Root class="border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
			<div class="absolute inset-x-0 bottom-0 h-1 bg-violet-600"></div>
			<Card.Header class="flex flex-row items-center justify-between pb-2">
				<Card.Title class="text-sm font-semibold text-zinc-500">Total Resumes</Card.Title>
				<span class="p-2 rounded-lg bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
				</span>
			</Card.Header>
			<Card.Content>
				{#if isFirstLoad && resumesStore.isLoading}
					<div class="h-9 w-12 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
				{:else}
					<span class="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">{totalCount}</span>
				{/if}
			</Card.Content>
		</Card.Root>

		<!-- Published Resumes -->
		<Card.Root class="border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
			<div class="absolute inset-x-0 bottom-0 h-1 bg-emerald-500"></div>
			<Card.Header class="flex flex-row items-center justify-between pb-2">
				<Card.Title class="text-sm font-semibold text-zinc-500">Published</Card.Title>
				<span class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
				</span>
			</Card.Header>
			<Card.Content>
				{#if isFirstLoad && resumesStore.isLoading}
					<div class="h-9 w-12 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
				{:else}
					<span class="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">{publishedCount}</span>
				{/if}
			</Card.Content>
		</Card.Root>

		<!-- Draft Resumes -->
		<Card.Root class="border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
			<div class="absolute inset-x-0 bottom-0 h-1 bg-amber-500"></div>
			<Card.Header class="flex flex-row items-center justify-between pb-2">
				<Card.Title class="text-sm font-semibold text-zinc-500">Drafts</Card.Title>
				<span class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
				</span>
			</Card.Header>
			<Card.Content>
				{#if isFirstLoad && resumesStore.isLoading}
					<div class="h-9 w-12 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
				{:else}
					<span class="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">{draftCount}</span>
				{/if}
			</Card.Content>
		</Card.Root>
	</div>

	<!-- Recent Resumes Section -->
	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-xl font-bold text-zinc-900 dark:text-zinc-50">Recent Resumes</h2>
			{#if totalCount > 0}
				<a href="/resumes" class="text-sm font-semibold text-violet-500 hover:text-violet-600 hover:underline">
					View all resumes
				</a>
			{/if}
		</div>

		{#if isFirstLoad && resumesStore.isLoading}
			<!-- Loading Skeleton Grid -->
			<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each [1, 2, 3] as i (i)}
					<Card.Root class="border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col h-48 bg-card">
						<span class="sr-only">Skeleton {i}</span>
						<Card.Content class="p-6 flex flex-col justify-between h-full">
							<div class="space-y-3">
								<div class="h-5 w-2/3 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
								<div class="h-4 w-full bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
								<div class="h-4 w-5/6 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
							</div>
							<div class="flex justify-between items-center border-t border-zinc-100 dark:border-zinc-900 pt-4 mt-2">
								<div class="h-4 w-1/4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
								<div class="h-4 w-1/4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded"></div>
							</div>
						</Card.Content>
					</Card.Root>
				{/each}
			</div>
		{:else if recentResumes.length > 0}
			<!-- Resumes Grid -->
			<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each recentResumes as resume (resume.id)}
					<ResumeCard
						{resume}
						onEdit={handleEdit}
						onDelete={handleDelete}
					/>
				{/each}
			</div>
		{:else}
			<!-- Empty State Card -->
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
</div>

<!-- Modal Dialogs -->
<CreateResumeDialog bind:open={showCreateDialog} />
<EditResumeDialog bind:open={showEditDialog} resume={selectedResume} />
<DeleteResumeDialog bind:open={showDeleteDialog} resume={selectedResume} />

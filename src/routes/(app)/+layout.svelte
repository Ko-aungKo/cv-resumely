<script lang="ts">
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import Sidebar from "$lib/components/Sidebar.svelte";
	import Header from "$lib/components/Header.svelte";

	const { children } = $props();

	// Detect if current route is the resume editor
	const isEditorRoute = $derived(page.route.id === "/(app)/resumes/[id]");

	// Route Protection: Redirect guests trying to access app pages back to login
	$effect(() => {
		if (authStore.isInitialized && !authStore.isAuthenticated) {
			goto("/login", { replaceState: true });
		}
	});

	// Get styling for toast type
	function getToastStyle(type: string) {
		switch (type) {
			case "success":
				return "bg-emerald-50 text-emerald-900 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/50";
			case "warning":
				return "bg-amber-50 text-amber-900 border-amber-250 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900/50";
			case "info":
				return "bg-blue-50 text-blue-900 border-blue-250 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/50";
			case "error":
			default:
				return "bg-rose-50 text-rose-900 border-rose-250 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-900/50";
		}
	}
</script>

{#if authStore.isInitialized && authStore.isAuthenticated}
	{#if isEditorRoute}
		<!-- Fullscreen Editor Space (Canva/Figma Style) -->
		<div class="h-screen w-screen overflow-hidden bg-zinc-100/50 dark:bg-zinc-950">
			{@render children()}
		</div>
	{:else}
		<div class="flex h-screen w-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
			<!-- Global Sidebar Navigation -->
			<Sidebar />

			<!-- Main Page Frame -->
			<div class="flex flex-1 flex-col overflow-hidden">
				<!-- Header -->
				<Header />

				<!-- Scrollable Page Container -->
				<main class="flex-1 overflow-y-auto p-6 lg:p-8">
					<div class="mx-auto max-w-5xl">
						{@render children()}
					</div>
				</main>
			</div>
		</div>
	{/if}

	<!-- Floating Toast Alerts Portal -->
	<div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md w-full sm:w-80 pointer-events-none">
		{#each errorStore.toasts as toast (toast.id)}
			<div
				class="pointer-events-auto flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300 transition-all {getToastStyle(toast.type)}"
				role="alert"
			>
				<!-- Icon Resolver -->
				{#if toast.type === "success"}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 shrink-0 mt-0.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
				{:else if toast.type === "warning"}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 shrink-0 mt-0.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
				{:else if toast.type === "info"}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 shrink-0 mt-0.5"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 111.085 1.086L13.07 13.24a.75.75 0 00-.2 0l-1.438.72a.75.75 0 01-1.085-1.085l1.438-.72zM12 9h.008v.008H12V9zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 shrink-0 mt-0.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
				{/if}

				<!-- Content -->
				<div class="flex-1 min-w-0">
					<p class="text-sm font-semibold">{toast.type.toUpperCase()}</p>
					<p class="text-xs mt-1 text-muted-foreground break-words">{toast.message}</p>
				</div>

				<!-- Dismiss button -->
				<button
					class="shrink-0 text-muted-foreground hover:text-foreground opacity-60 hover:opacity-100 transition"
					onclick={() => errorStore.removeToast(toast.id)}
					aria-label="Dismiss"
				>
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
				</button>
			</div>
		{/each}
	</div>
{/if}

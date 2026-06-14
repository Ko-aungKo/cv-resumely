<script lang="ts">
	import { page } from "$app/stores";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";

	// Derive page title based on active path
	const pageTitle = $derived(() => {
		const path = $page.url.pathname;
		if (path.startsWith("/dashboard")) return "Dashboard";
		if (path.startsWith("/resumes")) return "My Resumes";
		return "CVBuilder";
	});
</script>

<header class="flex h-16 w-full items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6">
	<!-- Page title breadcrumb -->
	<div class="flex items-center gap-2 text-sm">
		<span class="text-muted-foreground font-medium">App</span>
		<span class="text-muted-foreground">/</span>
		<span class="font-semibold text-foreground">{pageTitle()}</span>
	</div>

	<!-- Right Profile / Header Actions -->
	<div class="flex items-center gap-4">
		<div class="text-right hidden sm:block">
			<p class="text-xs text-muted-foreground">Logged in as</p>
			<p class="text-sm font-medium text-foreground">{authStore.user?.name || "User"}</p>
		</div>
		
		<!-- Avatar Placeholder -->
		<div class="h-8 w-8 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center font-bold text-sm select-none border border-violet-200 dark:border-violet-800">
			{(authStore.user?.name || "U").substring(0, 2).toUpperCase()}
		</div>
	</div>
</header>

<script lang="ts">
	import { goto } from "$app/navigation";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";

	$effect(() => {
		if (authStore.isInitialized) {
			if (authStore.isAuthenticated) {
				goto("/dashboard", { replaceState: true });
			} else {
				goto("/login", { replaceState: true });
			}
		}
	});
</script>

<svelte:head>
	<title>CVBuilder</title>
</svelte:head>

<!-- Fullscreen Redirect Loading State -->
<div class="fixed inset-0 flex items-center justify-center bg-background text-foreground">
	<div class="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary"></div>
</div>

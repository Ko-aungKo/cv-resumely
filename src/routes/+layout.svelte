<script lang="ts">
	import "./layout.css";
	import { onMount } from "svelte";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";

	const { children } = $props();

	onMount(async () => {
		await authStore.checkSession();
	});
</script>

{#if !authStore.isInitialized}
	<!-- Premium Fullscreen Loading State -->
	<div class="fixed inset-0 flex flex-col items-center justify-center bg-background text-foreground transition-all duration-300">
		<div class="relative flex flex-col items-center gap-4">
			<!-- Animated Gradient Spinner -->
			<div class="h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-primary"></div>
			<div class="text-sm font-semibold tracking-wider text-muted-foreground animate-pulse">
				Initializing Resume Builder...
			</div>
		</div>
	</div>
{:else}
	{@render children()}
{/if}

<script lang="ts">
	import { goto } from "$app/navigation";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";

	const { children } = $props();

	// Protected route check: if user is logged in, redirect them to dashboard
	$effect(() => {
		if (authStore.isInitialized && authStore.isAuthenticated) {
			goto("/dashboard", { replaceState: true });
		}
	});
</script>

{#if authStore.isInitialized && !authStore.isAuthenticated}
	<div class="grid min-h-screen grid-cols-1 lg:grid-cols-12">
		<!-- Branding Sidebar (Hidden on mobile) -->
		<div class="relative hidden flex-col justify-between bg-zinc-950 p-10 text-white dark:border-r lg:col-span-5 lg:flex">
			<!-- Subtle premium background gradient and glass pattern -->
			<div class="absolute inset-0 bg-gradient-to-tr from-violet-600/30 via-zinc-950 to-zinc-950 opacity-90"></div>
			<div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent"></div>
			
			<div class="relative z-20 flex items-center gap-2 text-lg font-bold tracking-tight">
				<!-- Brand Icon -->
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6 text-violet-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
				<span>CVBuilder<span class="text-violet-500">.</span></span>
			</div>
			
			<div class="relative z-20 mt-auto">
				<blockquote class="space-y-2">
					<p class="text-lg font-medium leading-relaxed text-zinc-300">
						&ldquo;This resume builder drastically simplified my job application process. I was able to compile multiple resumes, manage sections dynamically, and secure interviews at leading tech companies.&rdquo;
					</p>
					<footer class="text-sm font-semibold text-zinc-400">Sophia Martinez, Software Engineer</footer>
				</blockquote>
			</div>
		</div>

		<!-- Auth Form Container -->
		<div class="flex flex-col items-center justify-center p-6 lg:col-span-7 bg-zinc-50 dark:bg-zinc-950">
			<div class="w-full max-w-[400px]">
				{@render children()}
			</div>
		</div>
	</div>
{/if}

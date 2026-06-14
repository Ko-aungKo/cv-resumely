<script lang="ts">
	import { page } from "$app/stores";
	import { goto } from "$app/navigation";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import { Separator } from "$lib/components/ui/separator/index.js";

	// Handle logout request
	async function handleLogout() {
		try {
			await authStore.logout();
			errorStore.addToast("Successfully logged out.", "success");
			goto("/login");
		} catch {
			errorStore.addToast("Failed to logout. Please try again.", "error");
		}
	}

	// Helper to check if a navigation item is active
	const isActive = (path: string) => {
		return $page.url.pathname === path || $page.url.pathname.startsWith(path + "/");
	};
</script>

<aside class="flex h-full w-64 flex-col border-r border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100">
	<!-- Sidebar Header -->
	<div class="flex h-16 items-center px-6">
		<a href="/dashboard" class="flex items-center gap-2 font-bold text-lg tracking-tight text-white">
			<!-- Brand Icon -->
			<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 text-violet-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
			<span>CVBuilder<span class="text-violet-500">.</span></span>
		</a>
	</div>

	<Separator class="bg-zinc-850 opacity-40" />

	<!-- Navigation Items -->
	<nav class="flex-1 space-y-1.5 px-4 py-6">
		<a
			href="/dashboard"
			class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors {isActive('/dashboard') ? 'bg-violet-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}"
		>
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>
			Dashboard
		</a>

		<a
			href="/resumes"
			class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors {isActive('/resumes') ? 'bg-violet-600 text-white shadow-sm' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}"
		>
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
			My Resumes
		</a>
	</nav>

	<!-- Sidebar Footer User Profile -->
	<div class="mt-auto p-4 space-y-4">
		<Separator class="bg-zinc-850 opacity-40" />
		
		<div class="flex items-center justify-between gap-3 px-2">
			<div class="flex flex-col min-w-0">
				<span class="text-sm font-semibold truncate text-white">{authStore.user?.name || "User"}</span>
				<span class="text-xs truncate text-zinc-500">{authStore.user?.email || "user@example.com"}</span>
			</div>
			
			<Button
				variant="ghost"
				size="icon"
				class="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-md"
				onclick={handleLogout}
				title="Log out"
			>
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4.5 h-4.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
			</Button>
		</div>
	</div>
</aside>

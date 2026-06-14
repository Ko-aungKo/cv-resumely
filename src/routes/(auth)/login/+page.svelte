<script lang="ts">
	import { goto } from "$app/navigation";
	import { superForm, defaults, type SuperValidated } from "sveltekit-superforms";
	import { zod4 } from "sveltekit-superforms/adapters";
	import { loginSchema } from "$lib/features/auth/schemas/index.js";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "$lib/components/ui/card/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import FormField from "$lib/components/FormField.svelte";
	import type { LoginCredentials } from "$lib/features/auth/types/index.js";

	// Initialize form with default schema structure in SPA-mode
	const { form, errors, enhance, delayed, submitting } = superForm(
		defaults(zod4(loginSchema as any)) as any as SuperValidated<LoginCredentials>,
		{
			SPA: true,
			validators: zod4(loginSchema as any),
			onUpdate: async ({ form }) => {
				if (!form.valid) return;
				
				try {
					await authStore.login(form.data);
					errorStore.addToast("Successfully logged in!", "success");
					goto("/dashboard");
				} catch (err: any) {
					// Handle API validation errors by setting them in the form
					if (err.status === 422 && err.errors) {
						Object.entries(err.errors).forEach(([field, msgs]) => {
							const message = (msgs as string[])[0];
							if (message) {
								if (field === "email") $errors.email = [message];
								if (field === "password") $errors.password = [message];
							}
						});
					} else {
						errorStore.addToast(err.message || "Failed to sign in. Please check your credentials.", "error");
					}
				}
			}
		}
	);

	// Derived loading state combining Superforms delay and store state
	const isLoading = $derived($submitting || $delayed || authStore.isLoading);
</script>

<svelte:head>
	<title>Sign In - CVBuilder</title>
	<meta name="description" content="Sign in to your CVBuilder account to manage and edit your resumes." />
</svelte:head>

<Card class="border-zinc-200 dark:border-zinc-800 shadow-md">
	<CardHeader class="space-y-1">
		<CardTitle class="text-2xl font-bold tracking-tight">Sign in</CardTitle>
		<CardDescription class="text-zinc-500">
			Enter your email and password to access your dashboard
		</CardDescription>
	</CardHeader>
	<CardContent>
		<form method="POST" use:enhance class="space-y-4">
			<FormField id="email" label="Email Address" error={$errors.email?.[0]}>
				<Input
					id="email"
					type="email"
					placeholder="name@example.com"
					autocomplete="email"
					disabled={isLoading}
					bind:value={$form.email}
				/>
			</FormField>
			
			<FormField id="password" label="Password" error={$errors.password?.[0]}>
				<Input
					id="password"
					type="password"
					placeholder="••••••••"
					autocomplete="current-password"
					disabled={isLoading}
					bind:value={$form.password}
				/>
			</FormField>

			<Button type="submit" class="w-full mt-2" disabled={isLoading}>
				{#if isLoading}
					<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
						<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
					</svg>
					Signing In...
				{:else}
					Sign In
				{/if}
			</Button>
		</form>
	</CardContent>
	<CardFooter class="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 dark:border-zinc-900 pt-6">
		<div class="text-sm text-zinc-500">
			Don't have an account? 
			<a href="/register" class="font-semibold text-primary hover:underline ml-1">Sign up</a>
		</div>
	</CardFooter>
</Card>

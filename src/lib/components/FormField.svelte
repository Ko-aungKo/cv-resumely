<script lang="ts">
	import { Label } from "$lib/components/ui/label/index.js";
	import type { Snippet } from "svelte";

	let {
		id,
		label,
		description = undefined,
		error = undefined,
		children,
		class: className = ""
	}: {
		id: string;
		label: string;
		description?: string;
		error?: string;
		children: Snippet;
		class?: string;
	} = $props();
</script>

<div class="space-y-2 {className}">
	<Label for={id} class={error ? "text-destructive" : ""}>
		{label}
	</Label>
	
	<div class="relative">
		{@render children()}
	</div>

	{#if description}
		<p class="text-muted-foreground text-xs">{description}</p>
	{/if}

	{#if error}
		<p class="text-destructive text-sm font-medium animate-in fade-in slide-in-from-top-1 duration-200">
			{error}
		</p>
	{/if}
</div>

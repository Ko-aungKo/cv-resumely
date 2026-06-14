<script lang="ts">
	import type { Resume } from "$lib/types/resources.js";
	import { resumesStore } from "../stores/resumes.svelte.js";
	import ResumeRenderer from "./ResumeRenderer.svelte";
	import { Button } from "$lib/components/ui/button/index.js";

	interface Props {
		resume: Resume;
		sections: any[];
	}

	let { resume, sections }: Props = $props();

	// Zoom management
	let zoom = $state(1.0);
	const zoomLevels = [0.5, 0.75, 1.0, 1.25, 1.5];

	function zoomOut() {
		const currentIndex = zoomLevels.indexOf(zoom);
		if (currentIndex > 0) {
			zoom = zoomLevels[currentIndex - 1]!;
		}
	}

	function zoomIn() {
		const currentIndex = zoomLevels.indexOf(zoom);
		if (currentIndex < zoomLevels.length - 1) {
			zoom = zoomLevels[currentIndex + 1]!;
		}
	}

	// Dynamic Style Settings Editor
	const colors = [
		{ name: "Purple", hex: "#7c3aed" },
		{ name: "Emerald", hex: "#10b981" },
		{ name: "Blue", hex: "#3b82f6" },
		{ name: "Rose", hex: "#f43f5e" },
		{ name: "Slate", hex: "#475569" },
		{ name: "Amber", hex: "#d97706" }
	];

	const fonts = ["Inter", "Outfit", "Playfair Display", "Roboto"];
	const spacings = ["compact", "normal", "loose"];

	const currentSettings = $derived({
		template: resume.template,
		primaryColor: resume.settings?.primaryColor || "#7c3aed",
		fontFamily: resume.settings?.fontFamily || "Inter",
		spacing: resume.settings?.spacing || "normal"
	});

	async function updateSetting(key: string, value: string) {
		const newSettings = {
			...resume.settings,
			[key]: value
		};

		// If changing template in settings, sync with main template column
		const template = key === "template" ? value : resume.template;

		try {
			await resumesStore.updateResume(resume.id, {
				title: resume.title,
				template,
				settings: newSettings
			});
		} catch (err) {
			console.error("Failed to update design setting:", err);
		}
	}
</script>

<div class="flex flex-col gap-4 w-full">
	<!-- Top Bar: Style Settings Editor Panel -->
	<div class="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
		<div class="flex flex-wrap items-center gap-6">
			<!-- Color Picker -->
			<div class="flex flex-col gap-1.5">
				<span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Accent Color</span>
				<div class="flex items-center gap-1.5">
					{#each colors as c}
						<button
							onclick={() => updateSetting("primaryColor", c.hex)}
							class="w-5 h-5 rounded-full border border-black/10 dark:border-white/10 transition-transform relative"
							class:scale-125={currentSettings.primaryColor === c.hex}
							style="background-color: {c.hex};"
							title={c.name}
						>
							{#if currentSettings.primaryColor === c.hex}
								<span class="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold">✓</span>
							{/if}
						</button>
					{/each}
				</div>
			</div>

			<!-- Font Selector -->
			<div class="flex flex-col gap-1.5">
				<span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Typography</span>
				<select
					value={currentSettings.fontFamily}
					onchange={(e) => updateSetting("fontFamily", e.currentTarget.value)}
					class="text-xs rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-1 px-2.5 focus:outline-none"
				>
					{#each fonts as f}
						<option value={f}>{f}</option>
					{/each}
				</select>
			</div>

			<!-- Spacing Mode -->
			<div class="flex flex-col gap-1.5">
				<span class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Spacing / Margins</span>
				<div class="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-md">
					{#each spacings as s}
						<button
							onclick={() => updateSetting("spacing", s)}
							class="text-[10px] font-semibold capitalize px-2 py-1 rounded transition-colors"
							class:bg-white={currentSettings.spacing === s}
							class:dark:bg-zinc-700={currentSettings.spacing === s}
							class:text-zinc-900={currentSettings.spacing === s}
							class:dark:text-zinc-50={currentSettings.spacing === s}
							class:text-zinc-500={currentSettings.spacing !== s}
						>
							{s}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>

	<!-- Scrollable Canvas Centering Wrapper -->
	<div class="relative overflow-auto flex items-start justify-center p-8 bg-zinc-50 dark:bg-zinc-950/40 rounded-xl border border-zinc-200 dark:border-zinc-800 w-full min-h-[500px] h-[72vh]">
		<div
			class="transition-all duration-200"
			style="
				transform: scale({zoom});
				transform-origin: top center;
				width: 210mm;
				height: 297mm;
				margin-bottom: calc(297mm * ({zoom} - 1));
			"
		>
			<ResumeRenderer {resume} {sections} mode="preview" />
		</div>
	</div>

	<!-- Bottom Bar: Zoom Controls -->
	<div class="flex items-center justify-center gap-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm max-w-xs mx-auto px-4">
		<Button
			variant="ghost"
			size="sm"
			onclick={zoomOut}
			disabled={zoom === zoomLevels[0]}
			class="h-8 w-8 p-0"
		>
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15" /></svg>
		</Button>
		<span class="text-xs font-bold w-12 text-center text-zinc-600 dark:text-zinc-400">
			{Math.round(zoom * 100)}%
		</span>
		<Button
			variant="ghost"
			size="sm"
			onclick={zoomIn}
			disabled={zoom === zoomLevels[zoomLevels.length - 1]}
			class="h-8 w-8 p-0"
		>
			<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
		</Button>
	</div>
</div>

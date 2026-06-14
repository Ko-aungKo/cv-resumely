<script lang="ts">
	import type { Resume } from "$lib/types/resources.js";
	import { authStore } from "$lib/features/auth/stores/auth.svelte.js";

	interface Props {
		resume: Resume;
		sections: any[];
		mode?: "preview" | "print";
	}

	let { resume, sections, mode = "preview" }: Props = $props();

	// Style settings defaults and resolver
	const defaultSettings = {
		template: "f8d83962-d9b8-4c6e-821f-818a7b420001",
		primaryColor: "#7c3aed",
		fontFamily: "Inter",
		spacing: "normal"
	};

	let settings = $derived({
		...defaultSettings,
		...(resume.settings || {})
	});

	// Dynamic computed user details for header
	let displayName = $derived(authStore.user?.name || "Your Name");
	let displayEmail = $derived(authStore.user?.email || "email@example.com");

	// Formatting first and rest of name for creative minimal template
	let firstWord = $derived(displayName.split(" ")[0] || "Your");
	let restOfName = $derived(displayName.substring(firstWord.length).trim() || "Name");
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Roboto:wght@300;400;500;700;900&display=swap" rel="stylesheet">
</svelte:head>

<!-- Strict A4 Page -->
<div
	class="a4-page relative overflow-hidden bg-white select-none transition-all duration-300 print:shadow-none print:border-none print:m-0"
	class:shadow-2xl={mode === "preview"}
	class:border={mode === "preview"}
	class:border-zinc-200={mode === "preview"}
	style="
		--primary-color: {settings.primaryColor};
		--font-family: '{settings.fontFamily}', sans-serif;
		--page-padding: {settings.spacing === 'compact' ? '12mm' : settings.spacing === 'loose' ? '28mm' : '20mm'};
		--line-height: {settings.spacing === 'compact' ? '1.25' : settings.spacing === 'loose' ? '1.65' : '1.45'};
		--section-gap: {settings.spacing === 'compact' ? '12px' : settings.spacing === 'loose' ? '24px' : '18px'};
		--item-gap: {settings.spacing === 'compact' ? '6px' : settings.spacing === 'loose' ? '14px' : '10px'};
		font-family: var(--font-family);
		width: 210mm;
		height: 297mm;
		min-width: 210mm;
		min-height: 297mm;
		max-width: 210mm;
		max-height: 297mm;
		padding: var(--page-padding);
		line-height: var(--line-height);
		box-sizing: border-box;
		color: #18181b;
	"
>
	<!-- Template Picker -->
	{#if settings.template === "f8d83962-d9b8-4c6e-821f-818a7b420001"}
		<!-- MINIMALIST CLASSIC -->
		<div class="font-serif h-full flex flex-col justify-start" style="gap: var(--section-gap);">
			<!-- Header -->
			<div class="text-center pb-3 border-b border-zinc-200">
				<h2 class="text-3xl font-extrabold tracking-tight" style="color: var(--primary-color);">{displayName}</h2>
				<p class="text-xs text-zinc-500 font-sans mt-1">{displayEmail} | New York, NY</p>
			</div>

			<!-- Sections -->
			{#each sections as s (s.id)}
				<div class="space-y-1">
					<h3 class="text-xs font-bold tracking-wider uppercase border-b border-zinc-200 pb-0.5" style="color: var(--primary-color);">
						{s.type === 'custom' ? (s.content.title || 'Custom') : s.type}
					</h3>
					
					{#if s.type === "profile"}
						<p class="text-xs leading-relaxed font-sans text-zinc-700">{s.content.summary || ""}</p>
					{:else if s.type === "experience"}
						<div class="text-xs">
							<div class="flex justify-between font-bold text-zinc-800">
								<span>{s.content.position || ""} - {s.content.company || ""}</span>
								<span>{s.content.start_date || ""} - {s.content.is_current ? 'Present' : (s.content.end_date || "")}</span>
							</div>
							{#if s.content.location}
								<p class="text-[10px] text-zinc-400 font-sans italic">{s.content.location}</p>
							{/if}
							<p class="mt-1 leading-relaxed font-sans text-zinc-600">{s.content.description || ""}</p>
						</div>
					{:else if s.type === "education"}
						<div class="text-xs">
							<div class="flex justify-between font-bold text-zinc-800">
								<span>{s.content.degree || ""} in {s.content.field_of_study || ""}</span>
								<span>{s.content.start_date || ""} - {s.content.end_date || ""}</span>
							</div>
							<p class="text-[10px] text-zinc-500 font-sans">{s.content.school || ""} {s.content.location ? `| ${s.content.location}` : ""}</p>
							<p class="mt-1 font-sans text-zinc-600">{s.content.description || ""}</p>
						</div>
					{:else if s.type === "skills"}
						<div class="flex flex-wrap gap-1.5 pt-0.5 font-sans">
							{#each s.content.skills || [] as skill, i (i)}
								<span class="bg-zinc-100 text-zinc-800 text-[10px] px-2 py-0.5 rounded font-medium">{skill}</span>
							{/each}
						</div>
					{:else if s.type === "projects"}
						<div class="text-xs">
							<div class="flex justify-between font-bold text-zinc-800">
								<span>{s.content.name || ""} {s.content.role ? `(${s.content.role})` : ""}</span>
								<span>{s.content.start_date || ""} - {s.content.end_date || ""}</span>
							</div>
							{#if s.content.url}
								<a href={s.content.url} target="_blank" class="text-[10px] text-violet-600 font-sans hover:underline block mt-0.5">{s.content.url}</a>
							{/if}
							<p class="mt-1 font-sans text-zinc-600">{s.content.description || ""}</p>
						</div>
					{:else if s.type === "certifications"}
						<div class="text-xs font-sans">
							<span class="font-bold text-zinc-800">{s.content.name || ""}</span>
							<span class="text-zinc-500"> — {s.content.issuer || ""} ({s.content.date || ""})</span>
						</div>
					{:else if s.type === "languages"}
						<div class="text-xs font-sans">
							<span class="font-bold text-zinc-800">{s.content.language || ""}</span>
							<span class="text-zinc-500"> ({s.content.proficiency || ""})</span>
						</div>
					{:else if s.type === "custom"}
						<p class="text-xs font-sans leading-relaxed text-zinc-600">{s.content.description || ""}</p>
					{/if}
				</div>
			{/each}
		</div>
	{:else if settings.template === "f8d83962-d9b8-4c6e-821f-818a7b420002"}
		<!-- MODERN EXECUTIVE -->
		<div class="font-sans h-full flex flex-col justify-start" style="gap: var(--section-gap);">
			<!-- Top colored bar header -->
			<div class="-mx-8 -mt-8 p-6 mb-2" style="background-color: var(--primary-color); color: #ffffff;">
				<h2 class="text-3xl font-extrabold tracking-tight">{displayName}</h2>
				<p class="text-xs text-white/80 mt-1">{displayEmail} | New York, NY</p>
			</div>

			<!-- Content Layout Grid -->
			<div class="grid grid-cols-3 gap-6 flex-1 items-start">
				<!-- Sidebar (Skills, Langs, etc) -->
				<div class="col-span-1 space-y-4">
					{#each sections.filter(s => ['skills', 'languages', 'certifications'].includes(s.type)) as s (s.id)}
						<div class="space-y-1.5">
							<h3 class="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400" style="color: var(--primary-color);">
								{s.type}
							</h3>
							{#if s.type === "skills"}
								<div class="flex flex-wrap gap-1">
									{#each s.content.skills || [] as skill, i (i)}
										<span class="bg-zinc-100 text-zinc-800 text-[10px] px-2 py-0.5 rounded font-medium">{skill}</span>
									{/each}
								</div>
							{:else if s.type === "certifications"}
								<div class="space-y-1 text-xs">
									<div class="font-bold text-zinc-800">{s.content.name || ""}</div>
									<div class="text-zinc-500 text-[10px]">{s.content.issuer || ""}</div>
								</div>
							{:else if s.type === "languages"}
								<div class="text-xs flex justify-between">
									<span class="font-bold text-zinc-800">{s.content.language || ""}</span>
									<span class="text-zinc-500">{s.content.proficiency || ""}</span>
								</div>
							{/if}
						</div>
					{/each}
				</div>

				<!-- Main details panel -->
				<div class="col-span-2 space-y-4 border-l border-zinc-100 pl-4">
					{#each sections.filter(s => !['skills', 'languages', 'certifications'].includes(s.type)) as s (s.id)}
						<div class="space-y-1.5">
							<h3 class="text-xs font-bold text-zinc-900 border-b border-zinc-200 pb-0.5 uppercase tracking-wide">
								{s.type === 'custom' ? (s.content.title || 'Custom') : s.type}
							</h3>
							{#if s.type === "profile"}
								<p class="text-xs leading-relaxed text-zinc-600">{s.content.summary || ""}</p>
							{:else if s.type === "experience"}
								<div class="text-xs">
									<div class="flex justify-between font-bold text-zinc-900">
										<span>{s.content.position || ""}</span>
										<span class="text-[10px] text-zinc-500 font-normal">{s.content.start_date || ""} - {s.content.is_current ? 'Present' : (s.content.end_date || "")}</span>
									</div>
									<div class="text-[10px] font-semibold" style="color: var(--primary-color);">{s.content.company || ""} {s.content.location ? `| ${s.content.location}` : ""}</div>
									<p class="mt-1 text-zinc-600 leading-relaxed text-xs">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "education"}
								<div class="text-xs">
									<div class="flex justify-between font-bold text-zinc-900">
										<span>{s.content.degree || ""}</span>
										<span class="text-[10px] text-zinc-500 font-normal">{s.content.start_date || ""} - {s.content.end_date || ""}</span>
									</div>
									<div class="text-[10px] text-zinc-700">{s.content.school || ""} | {s.content.field_of_study || ""}</div>
									<p class="mt-1 text-xs text-zinc-500">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "projects"}
								<div class="text-xs">
									<div class="flex justify-between font-bold text-zinc-900">
										<span>{s.content.name || ""}</span>
										<span class="text-[10px] text-zinc-500 font-normal">{s.content.start_date || ""} - {s.content.end_date || ""}</span>
									</div>
									{#if s.content.url}
										<a href={s.content.url} target="_blank" class="text-[10px] text-violet-600 hover:underline">{s.content.url}</a>
									{/if}
									<p class="mt-1 text-xs text-zinc-600">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "custom"}
								<p class="text-xs text-zinc-600 leading-relaxed">{s.content.description || ""}</p>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		<!-- CREATIVE MINIMAL -->
		<div class="font-sans h-full flex flex-col justify-start" style="gap: var(--section-gap);">
			<!-- Header -->
			<div class="pb-3 border-b border-zinc-150">
				<h2 class="text-4xl font-light text-zinc-900 tracking-tight">{firstWord} <span class="font-semibold" style="color: var(--primary-color);">{restOfName}</span></h2>
				<p class="text-[10px] uppercase tracking-widest text-zinc-400 mt-1">{displayEmail} | New York, NY</p>
			</div>

			<!-- Sections list -->
			<div class="space-y-4">
				{#each sections as s (s.id)}
					<div class="grid grid-cols-4 gap-2">
						<div class="col-span-1">
							<h3 class="text-[10px] font-bold uppercase tracking-wider" style="color: var(--primary-color);">
								{s.type === 'custom' ? (s.content.title || 'Custom') : s.type}
							</h3>
						</div>
						<div class="col-span-3 space-y-1">
							{#if s.type === "profile"}
								<p class="text-xs leading-relaxed text-zinc-600 italic">"{s.content.summary || ""}"</p>
							{:else if s.type === "experience"}
								<div class="text-xs">
									<div class="font-bold text-zinc-900">{s.content.position || ""}</div>
									<div class="flex justify-between text-[10px] text-zinc-500 font-medium mt-0.5">
										<span>{s.content.company || ""} {s.content.location ? `— ${s.content.location}` : ""}</span>
										<span>{s.content.start_date || ""} - {s.content.is_current ? 'Present' : (s.content.end_date || "")}</span>
									</div>
									<p class="mt-1 text-zinc-600 leading-relaxed text-xs">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "education"}
								<div class="text-xs">
									<div class="font-bold text-zinc-900">{s.content.school || ""}</div>
									<div class="flex justify-between text-[10px] text-zinc-500 font-medium mt-0.5">
										<span>{s.content.degree || ""} in {s.content.field_of_study || ""}</span>
										<span>{s.content.start_date || ""} - {s.content.end_date || ""}</span>
									</div>
									<p class="mt-1 text-xs text-zinc-600">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "skills"}
								<div class="flex flex-wrap gap-1.5 pt-0.5">
									{#each s.content.skills || [] as skill, i (i)}
										<span class="bg-zinc-100 text-zinc-700 text-[10px] px-2.5 py-0.5 rounded-full font-medium" style="background-color: {settings.primaryColor}15; color: var(--primary-color);">{skill}</span>
									{/each}
								</div>
							{:else if s.type === "projects"}
								<div class="text-xs">
									<div class="font-bold text-zinc-900">{s.content.name || ""}</div>
									<div class="flex justify-between text-[10px] text-zinc-500 mt-0.5">
										<span>{s.content.role || ""}</span>
										<span>{s.content.start_date || ""} - {s.content.end_date || ""}</span>
									</div>
									{#if s.content.url}
										<a href={s.content.url} target="_blank" class="text-[10px] text-violet-600 hover:underline mt-0.5 block">{s.content.url}</a>
									{/if}
									<p class="mt-1 text-xs text-zinc-600">{s.content.description || ""}</p>
								</div>
							{:else if s.type === "certifications"}
								<div class="text-xs">
									<span class="font-bold text-zinc-950">{s.content.name || ""}</span>
									<span class="text-zinc-500"> — {s.content.issuer || ""} ({s.content.date || ""})</span>
								</div>
							{:else if s.type === "languages"}
								<div class="text-xs flex gap-2">
									<span class="font-bold text-zinc-950">{s.content.language || ""}</span>
									<span class="text-zinc-500">({s.content.proficiency || ""})</span>
								</div>
							{:else if s.type === "custom"}
								<p class="text-xs text-zinc-600 leading-relaxed">{s.content.description || ""}</p>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	/* Global print rules to guarantee A4 pixel-perfect layouts */
	@media print {
		:global(body) {
			background: white !important;
			margin: 0 !important;
			padding: 0 !important;
			-webkit-print-color-adjust: exact !important;
			print-color-adjust: exact !important;
		}
		
		:global(.a4-page) {
			width: 210mm !important;
			height: 297mm !important;
			page-break-after: always;
			page-break-inside: avoid;
		}
	}
</style>

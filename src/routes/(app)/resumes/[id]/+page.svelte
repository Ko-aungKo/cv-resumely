<script lang="ts">
	import { onMount } from "svelte";
	import { page } from "$app/state";
	import { goto } from "$app/navigation";
	import { resumesStore } from "$lib/features/resumes/stores/resumes.svelte.js";
	import { sectionsStore } from "$lib/features/sections/sections.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Textarea } from "$lib/components/ui/textarea/index.js";
	import { dndzone } from "svelte-dnd-action";
	import type { ResumeSection } from "$lib/types/resources.js";
	import ResumeRenderer from "$lib/features/resumes/components/ResumeRenderer.svelte";

	const resumeId = $derived(page.params.id as string);
	let isLoading = $state(true);
	let activeSectionId = $state<string | null>(null);
	let showAddMenu = $state(false);

	// Zoom management
	let zoom = $state(0.85); // Fits workspace beautifully on standard screens
	const zoomLevels = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5];

	function zoomOut() {
		const idx = zoomLevels.findIndex(z => z >= zoom - 0.05);
		if (idx > 0) {
			zoom = zoomLevels[idx - 1]!;
		} else {
			zoom = Math.max(0.5, zoom - 0.1);
		}
	}

	function zoomIn() {
		const idx = zoomLevels.findIndex(z => z > zoom + 0.05);
		if (idx !== -1) {
			zoom = zoomLevels[idx]!;
		} else {
			zoom = Math.min(1.5, zoom + 0.1);
		}
	}

	function resetZoom() {
		zoom = 0.85;
	}

	// Fetch active resume details and its sections
	onMount(async () => {
		try {
			await resumesStore.loadResume(resumeId);
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to load resume.", "error");
			goto("/resumes");
		} finally {
			isLoading = false;
		}
	});

	const resume = $derived(resumesStore.activeResume);
	let sections = $derived.by(() => {
		return (resume?.sections || []) as any[];
	});

	const hasProfile = $derived(sections.some((s) => s.type === "profile"));
	const hasSkills = $derived(sections.some((s) => s.type === "skills"));
	const hasLanguages = $derived(sections.some((s) => s.type === "languages"));
	const hasExperience = $derived(sections.some((s) => s.type === "experience"));
	const hasEducation = $derived(sections.some((s) => s.type === "education"));
	const hasProjects = $derived(sections.some((s) => s.type === "projects"));
	const hasCertifications = $derived(sections.some((s) => s.type === "certifications"));

	// Reorder triggers
	function handleConsider(e: CustomEvent<{ items: ResumeSection[] }>) {
		if (resume) {
			resume.sections = e.detail.items;
		}
	}

	async function handleFinalize(e: CustomEvent<{ items: ResumeSection[] }>) {
		if (!resume) return;
		
		const updatedItems = e.detail.items.map((s, idx) => ({
			...s,
			position: idx
		}));
		resume.sections = updatedItems;

		try {
			await sectionsStore.reorder(
				resumeId,
				updatedItems.map((s) => ({ id: s.id, position: s.position }))
			);
			errorStore.addToast("Section order updated successfully.", "success");
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to save new order.", "error");
		}
	}

	// Add section method
	async function addSection(type: string) {
		showAddMenu = false;
		let defaultContent: Record<string, any> = {};

		switch (type) {
			case "profile":
				defaultContent = { summary: "A highly motivated professional..." };
				break;
			case "experience":
				defaultContent = {
					items: [
						{
							company: "Acme Corp",
							position: "Software Engineer",
							location: "New York, NY",
							start_date: "2023-01",
							end_date: "",
							is_current: true,
							description: "Developed and maintained web applications."
						}
					]
				};
				break;
			case "education":
				defaultContent = {
					items: [
						{
							school: "State University",
							degree: "Bachelor of Science",
							field_of_study: "Computer Science",
							location: "Boston, MA",
							start_date: "2018-09",
							end_date: "2022-05",
							is_current: false,
							description: "Graduated with Honors."
						}
					]
				};
				break;
			case "skills":
				defaultContent = {
					skills: ["TypeScript", "Svelte", "Node.js", "Tailwind CSS"]
				};
				break;
			case "projects":
				defaultContent = {
					items: [
						{
							name: "Personal Portfolio",
							role: "Lead Developer",
							start_date: "2023-06",
							end_date: "2023-08",
							description: "Built a fully responsive portfolio site.",
							url: "https://myportfolio.com"
						}
					]
				};
				break;
			case "certifications":
				defaultContent = {
					items: [
						{
							name: "AWS Certified Solutions Architect",
							issuer: "Amazon Web Services",
							date: "2024-01",
							url: ""
						}
					]
				};
				break;
			case "languages":
				defaultContent = {
					languages: [
						{ language: "English", proficiency: "Native" }
					]
				};
				break;
			case "custom":
				defaultContent = {
					title: "Custom Project",
					description: "Special achievement details go here."
				};
				break;
		}

		try {
			const newSection = await sectionsStore.create(resumeId, {
				type,
				content: defaultContent
			});
			activeSectionId = newSection.id;
			errorStore.addToast("Section added successfully!", "success");
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to add section.", "error");
		}
	}

	// Delete section method
	async function deleteSection(sectionId: string) {
		if (!confirm("Are you sure you want to delete this section?")) return;
		try {
			await sectionsStore.delete(resumeId, sectionId);
			if (activeSectionId === sectionId) {
				activeSectionId = null;
			}
			errorStore.addToast("Section deleted successfully.", "success");
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to delete section.", "error");
		}
	}

	// Save section content edits
	async function saveSection(section: ResumeSection) {
		try {
			await sectionsStore.update(resumeId, section.id, {
				type: section.type,
				content: section.content
			});
			errorStore.addToast("Changes saved successfully!", "success");
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to save section.", "error");
		}
	}

	// Toggle publishing status
	async function togglePublish() {
		if (!resume) return;
		try {
			await resumesStore.updateResume(resume.id, {
				title: resume.title,
				template: resume.template,
				is_published: !resume.is_published
			});
			errorStore.addToast(
				`Resume successfully ${resume.is_published ? "published" : "set to draft"}!`,
				"success"
			);
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to update publish status.", "error");
		}
	}

	// Update resume title directly
	async function updateResumeTitle(title: string) {
		if (!resume || !title.trim()) return;
		try {
			await resumesStore.updateResume(resume.id, {
				title: title.trim(),
				template: resume.template,
				settings: resume.settings ?? undefined
			});
			errorStore.addToast("Resume title updated!", "success");
		} catch (err: any) {
			errorStore.addToast(err.message || "Failed to update title.", "error");
		}
	}

	// Design configuration values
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
		template: resume?.template || "f8d83962-d9b8-4c6e-821f-818a7b420001",
		primaryColor: resume?.settings?.primaryColor || "#7c3aed",
		fontFamily: resume?.settings?.fontFamily || "Inter",
		spacing: resume?.settings?.spacing || "normal"
	});

	async function updateSetting(key: string, value: string) {
		if (!resume) return;
		const newSettings = {
			...resume.settings,
			[key]: value
		};

		const template = key === "template" ? value : resume.template;

		try {
			await resumesStore.updateResume(resume.id, {
				title: resume.title,
				template,
				settings: newSettings
			});
			errorStore.addToast("Design settings updated!", "success");
		} catch (err) {
			console.error("Failed to update design setting:", err);
			errorStore.addToast("Failed to update design settings.", "error");
		}
	}

	// Count list items in a section dynamically
	function getSectionItemCount(section: any): number {
		if (section.type === "skills") {
			return section.content.skills?.length || 0;
		}
		if (section.type === "languages") {
			return section.content.languages?.length || 0;
		}
		if (section.type === "profile") {
			return section.content.summary ? 1 : 0;
		}
		if (section.type === "custom") {
			return section.content.description ? 1 : 0;
		}
		return section.content.items?.length || 0;
	}
</script>

<svelte:head>
	<title>{resume ? `${resume.title} - Editor` : "Editor"} - CVBuilder</title>
</svelte:head>

{#if isLoading}
	<div class="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-zinc-50 dark:bg-zinc-950">
		<div class="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-600"></div>
		<p class="text-zinc-500 font-medium">Loading editor...</p>
	</div>
{:else if !resume}
	<div class="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-zinc-50 dark:bg-zinc-950 p-6 text-center">
		<h2 class="text-xl font-bold text-zinc-900 dark:text-zinc-50">Resume not found</h2>
		<p class="text-zinc-500 max-w-sm">The resume might have been deleted or you may not have access to it.</p>
		<Button href="/resumes">Back to Resumes</Button>
	</div>
{:else}
	<div class="h-screen w-screen overflow-hidden flex flex-col bg-zinc-50 dark:bg-zinc-950">
		<!-- TOP HEADER BAR -->
		<header class="flex h-14 w-full shrink-0 items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 z-10">
			<div class="flex items-center gap-3">
				<a href="/resumes" class="flex items-center gap-1 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
					<span class="text-xs font-semibold hidden sm:inline">Resumes</span>
				</a>
				<span class="text-zinc-300 dark:text-zinc-700">|</span>
				
				<div class="flex items-center gap-2">
					<input
						type="text"
						value={resume.title}
						onblur={(e) => updateResumeTitle(e.currentTarget.value)}
						class="font-bold text-sm bg-transparent border-b border-transparent hover:border-zinc-300 dark:hover:border-zinc-700 focus:border-violet-500 focus:outline-none px-1.5 py-0.5 rounded text-zinc-900 dark:text-zinc-50 transition-colors w-40 sm:w-60"
						title="Click to rename"
					/>
					<span class="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase {resume.is_published ? 'bg-emerald-50 text-emerald-700 border border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/50' : 'bg-amber-50 text-amber-700 border border-amber-250 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/50'}">
						{resume.is_published ? "Published" : "Draft"}
					</span>
				</div>
			</div>

			<div class="flex items-center gap-2">
				<Button variant="outline" size="sm" onclick={togglePublish} class="h-8 text-xs font-semibold">
					{resume.is_published ? "Set to Draft" : "Publish Resume"}
				</Button>
				<Button onclick={() => window.print()} size="sm" class="h-8 text-xs font-semibold gap-1.5 bg-violet-600 hover:bg-violet-700 text-white shadow-sm">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
					Download PDF
				</Button>
			</div>
		</header>

		<!-- WORKSPACE GRID -->
		<div class="flex-1 flex overflow-hidden w-full relative">
			
			<!-- LEFT SIDEBAR: SECTIONS NAVIGATOR -->
			<aside class="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col shrink-0 overflow-hidden">
				<div class="p-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between shrink-0">
					<span class="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Document Outline</span>
				</div>

				<!-- Outline List -->
				<div class="flex-1 overflow-y-auto p-3 space-y-4">
					<!-- Style Settings Trigger -->
					<button
						onclick={() => activeSectionId = null}
						class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all text-left"
						class:bg-violet-50={activeSectionId === null}
						class:border-violet-200={activeSectionId === null}
						class:text-violet-700={activeSectionId === null}
						class:bg-white={activeSectionId !== null}
						class:border-zinc-200={activeSectionId !== null}
						class:text-zinc-700={activeSectionId !== null}
						class:dark:bg-zinc-950={activeSectionId === null}
						class:dark:border-violet-900={activeSectionId === null}
						class:dark:text-violet-300={activeSectionId === null}
						class:dark:bg-zinc-900={activeSectionId !== null}
						class:dark:border-zinc-800={activeSectionId !== null}
						class:dark:text-zinc-450={activeSectionId !== null}
					>
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122l.73-.73 2.245 2.246a1 1 0 001.414 0l6.21-6.21a1 1 0 000-1.415l-2.245-2.243a1 1 0 00-1.414 0l-.73.73m-6.21 6.21a1 1 0 01-1.414 0l-2.245-2.243a1 1 0 010-1.414l6.21-6.21a1 1 0 011.414 0l2.246 2.243m-6.21 6.21l-1.243-1.243m1.243 1.243l1.39-1.39" /></svg>
						<span>Design & Styles</span>
					</button>

					<div class="flex items-center justify-between pt-2">
						<span class="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Sections</span>
					</div>

					{#if sections.length === 0}
						<p class="text-xs text-zinc-400 italic text-center py-4">No sections added</p>
					{:else}
						<div
							use:dndzone={{ items: sections, flipDurationMs: 200 }}
							onconsider={handleConsider}
							onfinalize={handleFinalize}
							class="space-y-1.5 focus:outline-none"
						>
							{#each sections as section (section.id)}
								<div
									class="group flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all cursor-pointer relative"
									class:bg-violet-50={activeSectionId === section.id}
									class:border-violet-200={activeSectionId === section.id}
									class:text-violet-700={activeSectionId === section.id}
									class:bg-white={activeSectionId !== section.id}
									class:border-zinc-200={activeSectionId !== section.id}
									class:text-zinc-700={activeSectionId !== section.id}
									class:dark:bg-zinc-900={activeSectionId !== section.id}
									class:dark:border-zinc-800={activeSectionId !== section.id}
									class:dark:text-zinc-300={activeSectionId !== section.id}
									class:dark:bg-zinc-950={activeSectionId === section.id}
									class:dark:border-violet-900={activeSectionId === section.id}
									class:dark:text-violet-300={activeSectionId === section.id}
									role="button"
									tabindex="0"
									onclick={() => activeSectionId = section.id}
									onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') activeSectionId = section.id; }}
								>
									<div class="flex items-center gap-2 min-w-0">
										<!-- Reorder Handle -->
										<span class="cursor-grab text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 transition-colors shrink-0 p-0.5">
											<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" class="w-3.5 h-3.5 opacity-40 group-hover:opacity-90"><path d="M8.5 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm10-12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" /></svg>
										</span>
										<span class="truncate font-semibold capitalize">
											{#if section.type === "experience"}
												Experience
											{:else if section.type === "education"}
												Education
											{:else if section.type === "projects"}
												Projects
											{:else if section.type === "certifications"}
												Certifications
											{:else if section.type === "custom"}
												{section.content.title || "Custom"}
											{:else}
												{section.type}
											{/if}
										</span>
									</div>

									<span class="text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold shrink-0">
										{getSectionItemCount(section)}
									</span>
								</div>
							{/each}
						</div>
					{/if}
				</div>

				<!-- Dropdown Menu / Bottom Menu -->
				<div class="p-3 border-t border-zinc-100 dark:border-zinc-800 shrink-0 relative">
					<Button onclick={() => (showAddMenu = !showAddMenu)} size="sm" class="w-full text-xs font-semibold">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
						Add Section
					</Button>
					{#if showAddMenu}
						<div class="absolute bottom-14 left-3 right-3 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl z-50 py-1">
							<button
								onclick={() => addSection("profile")}
								disabled={hasProfile}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Profile / Summary</span>
								{#if hasProfile}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("experience")}
								disabled={hasExperience}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Work Experience</span>
								{#if hasExperience}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("education")}
								disabled={hasEducation}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Education</span>
								{#if hasEducation}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("skills")}
								disabled={hasSkills}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Skills</span>
								{#if hasSkills}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("projects")}
								disabled={hasProjects}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Projects</span>
								{#if hasProjects}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("certifications")}
								disabled={hasCertifications}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Certifications</span>
								{#if hasCertifications}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button
								onclick={() => addSection("languages")}
								disabled={hasLanguages}
								class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent flex items-center justify-between"
							>
								<span>Languages</span>
								{#if hasLanguages}
									<span class="text-[9px] text-zinc-455 font-semibold bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">Added</span>
								{/if}
							</button>
							<button onclick={() => addSection("custom")} class="w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Custom Section</button>
						</div>
					{/if}
				</div>
			</aside>

			<!-- CENTER PANEL: ZOOMABLE CANVAS WORKSPACE -->
			<section class="flex-1 flex flex-col bg-zinc-100/50 dark:bg-zinc-950/20 overflow-hidden relative">
				<div class="h-10 shrink-0 border-b border-zinc-200/50 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 backdrop-blur flex items-center justify-between px-4 z-10">
					<span class="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">A4 Canvas</span>
					
					<div class="flex items-center gap-1.5 bg-zinc-200/50 dark:bg-zinc-800/50 p-0.5 rounded border border-zinc-300/20">
						<Button
							variant="ghost"
							size="icon"
							onclick={zoomOut}
							disabled={zoom <= 0.5}
							class="h-6 w-6 p-0 rounded hover:bg-white dark:hover:bg-zinc-750"
						>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="3" stroke="currentColor" class="w-3.5 h-3.5 text-zinc-650 dark:text-zinc-350"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15" /></svg>
						</Button>
						<button onclick={resetZoom} class="text-[10px] font-bold w-12 text-center text-zinc-650 dark:text-zinc-350 hover:text-violet-600 transition-colors">
							{Math.round(zoom * 100)}%
						</button>
						<Button
							variant="ghost"
							size="icon"
							onclick={zoomIn}
							disabled={zoom >= 1.5}
							class="h-6 w-6 p-0 rounded hover:bg-white dark:hover:bg-zinc-750"
						>
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="3" stroke="currentColor" class="w-3.5 h-3.5 text-zinc-650 dark:text-zinc-350"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
						</Button>
					</div>
					
					<span class="text-[9px] text-zinc-400 font-semibold">Scale fitting</span>
				</div>

				<!-- Zoom Container -->
				<div class="flex-1 overflow-auto p-12 flex justify-center items-start relative select-none">
					<div
						class="transition-transform duration-150 shadow-2xl rounded border border-zinc-200 dark:border-zinc-800 bg-white"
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
			</section>

			<!-- RIGHT PANEL: PROPERTIES SIDEBAR -->
			<aside class="w-96 border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col shrink-0 overflow-hidden">
				<!-- Header -->
				<div class="p-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between shrink-0 h-11">
					{#if activeSectionId === null}
						<span class="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">Document Settings</span>
					{:else}
						{@const activeSec = sections.find(s => s.id === activeSectionId)}
						<span class="text-xs font-bold text-zinc-850 dark:text-zinc-200 uppercase tracking-wider truncate">
							{#if activeSec}
								{#if activeSec.type === 'experience'}Experience{:else if activeSec.type === 'education'}Education{:else if activeSec.type === 'projects'}Projects{:else if activeSec.type === 'certifications'}Certifications{:else if activeSec.type === 'custom'}{activeSec.content.title || 'Custom'}{:else}{activeSec.type}{/if}
							{/if}
						</span>
						
						<div class="flex items-center gap-1.5 shrink-0">
							{#if activeSec}
								<Button
									variant="ghost"
									size="icon"
									class="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md"
									onclick={() => deleteSection(activeSec.id)}
									title="Delete Section"
								>
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.34 9m-4.72 0L9 9m5.68-6a2.22 2.22 0 00-2.1-.22L12 3m0 0l-.82-.57a2.22 2.22 0 00-2.1.22M3 9h18M5 9v11.25A2.25 2.25 0 007.25 22h9.5A2.25 2.25 0 0019 19.75V9" /></svg>
								</Button>
							{/if}
							<Button
								variant="ghost"
								size="icon"
								class="h-7 w-7 rounded-md text-zinc-400 hover:text-zinc-650"
								onclick={() => activeSectionId = null}
								title="Back to Settings"
							>
								<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
							</Button>
						</div>
					{/if}
				</div>

				<!-- Form Content -->
				<div class="flex-1 overflow-y-auto p-4">
					{#if activeSectionId === null}
						<!-- Styles and Layout selection -->
						<div class="space-y-6">
							<!-- Rename Title -->
							<div class="space-y-1.5">
								<label class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Rename Resume</label>
								<Input
									type="text"
									value={resume.title}
									onchange={(e) => updateResumeTitle(e.currentTarget.value)}
									placeholder="Enter resume title"
									class="text-xs"
								/>
							</div>

							<!-- Template Selection Cards -->
							<div class="space-y-2">
								<label class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Template Selection</label>
								<div class="grid grid-cols-1 gap-2">
									<button
										onclick={() => updateSetting("template", "f8d83962-d9b8-4c6e-821f-818a7b420001")}
										class="flex items-center gap-3 p-3 rounded-lg border text-left transition-all w-full {currentSettings.template === 'f8d83962-d9b8-4c6e-821f-818a7b420001' ? 'border-violet-500 bg-violet-50/10' : 'border-zinc-200 dark:border-zinc-800'}"
									>
										<div class="h-9 w-9 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center shrink-0 border border-zinc-200/50">
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 text-zinc-550"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" /></svg>
										</div>
										<div class="min-w-0 flex-1">
											<h4 class="font-bold text-xs text-zinc-900 dark:text-zinc-100">Minimalist Classic</h4>
											<p class="text-[9px] text-zinc-400 truncate mt-0.5">Classic academic single column design</p>
										</div>
									</button>

									<button
										onclick={() => updateSetting("template", "f8d83962-d9b8-4c6e-821f-818a7b420002")}
										class="flex items-center gap-3 p-3 rounded-lg border text-left transition-all w-full {currentSettings.template === 'f8d83962-d9b8-4c6e-821f-818a7b420002' ? 'border-violet-500 bg-violet-50/10' : 'border-zinc-200 dark:border-zinc-800'}"
									>
										<div class="h-9 w-9 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center shrink-0 border border-zinc-200/50">
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 text-zinc-550"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m-1.5 3h1.5m3-9h1.5m-1.5 3h1.5m-1.5 3h1.5m-1.5 3h1.5" /></svg>
										</div>
										<div class="min-w-0 flex-1">
											<h4 class="font-bold text-xs text-zinc-900 dark:text-zinc-100">Modern Executive</h4>
											<p class="text-[9px] text-zinc-400 truncate mt-0.5">Sleek multi-column corporate design</p>
										</div>
									</button>

									<button
										onclick={() => updateSetting("template", "f8d83962-d9b8-4c6e-821f-818a7b420003")}
										class="flex items-center gap-3 p-3 rounded-lg border text-left transition-all w-full {currentSettings.template === 'f8d83962-d9b8-4c6e-821f-818a7b420003' ? 'border-violet-500 bg-violet-50/10' : 'border-zinc-200 dark:border-zinc-800'}"
									>
										<div class="h-9 w-9 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center shrink-0 border border-zinc-200/50">
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 text-zinc-550"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 21l5.094-.813 6.61-6.61-4.281-4.281-6.61 6.61zM17 7.5L20.25 4.25m-3.25 3.25L14 4.5m3 3L20.25 4.25m0 0L21 3m-.75 1.25L17.75 1" /></svg>
										</div>
										<div class="min-w-0 flex-1">
											<h4 class="font-bold text-xs text-zinc-900 dark:text-zinc-100">Creative Minimal</h4>
											<p class="text-[9px] text-zinc-400 truncate mt-0.5">Asymmetrical design for tech professionals</p>
										</div>
									</button>
								</div>
							</div>

							<!-- Color picker -->
							<div class="space-y-2">
								<label class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Accent Color</label>
								<div class="flex flex-wrap items-center gap-2">
									{#each colors as c}
										<button
											onclick={() => updateSetting("primaryColor", c.hex)}
											class="w-7 h-7 rounded-full border border-black/10 dark:border-white/10 transition-transform relative hover:scale-110 flex items-center justify-center"
											class:scale-115={currentSettings.primaryColor === c.hex}
											style="background-color: {c.hex};"
											title={c.name}
										>
											{#if currentSettings.primaryColor === c.hex}
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="3" stroke="currentColor" class="w-3.5 h-3.5 text-white"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
											{/if}
										</button>
									{/each}
								</div>
							</div>

							<!-- Typography -->
							<div class="space-y-2">
								<label class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Typography</label>
								<select
									value={currentSettings.fontFamily}
									onchange={(e) => updateSetting("fontFamily", e.currentTarget.value)}
									class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-1.5 px-3 focus:outline-none"
								>
									{#each fonts as f}
										<option value={f}>{f}</option>
									{/each}
								</select>
							</div>

							<!-- Spacing -->
							<div class="space-y-2">
								<label class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Margins / Page Spacing</label>
								<div class="flex items-center gap-1 bg-zinc-150 dark:bg-zinc-800 p-0.5 rounded border border-zinc-200 dark:border-zinc-850">
									{#each spacings as s}
										<button
											onclick={() => updateSetting("spacing", s)}
											class="flex-1 text-center text-xs font-semibold capitalize py-1.5 rounded transition-colors"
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
					{:else}
						<!-- Dynamic specific section form fields -->
						{@const activeSec = sections.find(s => s.id === activeSectionId)}
						{#if activeSec}
							<div class="space-y-5">
								{#if activeSec.type === "profile"}
									<div class="space-y-2">
										<label for="summary-{activeSec.id}" class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Summary Text</label>
										<Textarea
											id="summary-{activeSec.id}"
											class="h-56 text-xs resize-none"
											bind:value={activeSec.content.summary}
											onblur={() => saveSection(activeSec)}
										/>
										<span class="text-[9px] text-zinc-400 block mt-1">Write a professional summary. Changes save automatically when clicking away.</span>
									</div>

								{:else if activeSec.type === "experience"}
									<div class="space-y-4">
										{#if !activeSec.content.items || activeSec.content.items.length === 0}
											<p class="text-xs text-zinc-500 italic py-6 text-center">No experience entries added yet.</p>
										{:else}
											<div class="space-y-4">
												{#each activeSec.content.items as item, index (index)}
													<div class="border border-zinc-200 dark:border-zinc-850 rounded-lg p-3 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-3">
														<div class="flex justify-between items-center">
															<span class="text-[10px] font-bold text-violet-500 uppercase tracking-wider">Entry #{index + 1}</span>
															<button
																type="button"
																onclick={() => {
																	activeSec.content.items = (activeSec.content.items || []).filter((_: any, i: number) => i !== index);
																	saveSection(activeSec);
																}}
																class="text-[9px] text-rose-500 hover:text-rose-600 font-bold uppercase"
															>
																Remove
															</button>
														</div>
														
														<div class="space-y-2">
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-450 uppercase">Company</label>
																<input
																	type="text"
																	value={item.company || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], company: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-450 uppercase">Position</label>
																<input
																	type="text"
																	value={item.position || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], position: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="grid grid-cols-2 gap-2">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-450 uppercase">Location</label>
																	<input
																		type="text"
																		value={item.location || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], location: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-450 uppercase">Start Date</label>
																	<input
																		type="text"
																		value={item.start_date || ""}
																		placeholder="YYYY-MM"
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], start_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
															</div>
															<div class="grid grid-cols-2 gap-2 items-center">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-450 uppercase">End Date</label>
																	<input
																		type="text"
																		value={item.end_date || ""}
																		placeholder="YYYY-MM"
																		disabled={item.is_current}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], end_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none disabled:opacity-40"
																	/>
																</div>
																<div class="flex items-center gap-1.5 pt-4">
																	<input
																		type="checkbox"
																		checked={item.is_current || false}
																		onchange={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], is_current: e.currentTarget.checked };
																			if (e.currentTarget.checked) {
																				updated[index].end_date = "";
																			}
																			activeSec.content.items = updated;
																			saveSection(activeSec);
																		}}
																		id="current-{activeSec.id}-{index}"
																		class="rounded border-zinc-350 text-violet-600 focus:ring-violet-500 h-3.5 w-3.5"
																	/>
																	<label for="current-{activeSec.id}-{index}" class="text-[9px] font-bold text-zinc-400 uppercase select-none cursor-pointer">Current</label>
																</div>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-450 uppercase">Description</label>
																<textarea
																	value={item.description || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], description: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none h-20 resize-none"
																></textarea>
															</div>
														</div>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.items = [
													...(activeSec.content.items || []),
													{ company: "", position: "", location: "", start_date: "", end_date: "", is_current: false, description: "" }
												];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Experience Entry
										</Button>
									</div>

								{:else if activeSec.type === "education"}
									<div class="space-y-4">
										{#if !activeSec.content.items || activeSec.content.items.length === 0}
											<p class="text-xs text-zinc-500 italic py-6 text-center">No education entries added yet.</p>
										{:else}
											<div class="space-y-4">
												{#each activeSec.content.items as item, index (index)}
													<div class="border border-zinc-200 dark:border-zinc-850 rounded-lg p-3 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-3">
														<div class="flex justify-between items-center">
															<span class="text-[10px] font-bold text-violet-500 uppercase tracking-wider">Entry #{index + 1}</span>
															<button
																type="button"
																onclick={() => {
																	activeSec.content.items = (activeSec.content.items || []).filter((_: any, i: number) => i !== index);
																	saveSection(activeSec);
																}}
																class="text-[9px] text-rose-500 hover:text-rose-600 font-bold uppercase"
															>
																Remove
															</button>
														</div>
														
														<div class="space-y-2">
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">School / Institution</label>
																<input
																	type="text"
																	value={item.school || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], school: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Degree</label>
																<input
																	type="text"
																	value={item.degree || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], degree: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Field of Study</label>
																<input
																	type="text"
																	value={item.field_of_study || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], field_of_study: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="grid grid-cols-2 gap-2">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">Location</label>
																	<input
																		type="text"
																		value={item.location || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], location: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">Start Date</label>
																	<input
																		type="text"
																		value={item.start_date || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], start_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
															</div>
															<div class="grid grid-cols-2 gap-2">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">End Date</label>
																	<input
																		type="text"
																		value={item.end_date || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], end_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Description</label>
																<textarea
																	value={item.description || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], description: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none h-20 resize-none"
																></textarea>
															</div>
														</div>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.items = [
													...(activeSec.content.items || []),
													{ school: "", degree: "", field_of_study: "", location: "", start_date: "", end_date: "", description: "" }
												];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Education Entry
										</Button>
									</div>

								{:else if activeSec.type === "skills"}
									<div class="space-y-4">
										<label class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Skill Tags</label>
										
										{#if !activeSec.content.skills || activeSec.content.skills.length === 0}
											<p class="text-xs text-zinc-500 italic py-6 text-center">No skill tags added yet.</p>
										{:else}
											<div class="flex flex-col gap-2">
												{#each activeSec.content.skills as skill, index (index)}
													<div class="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-2.5 py-1.5">
														<input
															type="text"
															value={skill}
															oninput={(e) => {
																const updated = [...(activeSec.content.skills || [])];
																updated[index] = e.currentTarget.value;
																activeSec.content.skills = updated;
															}}
															onblur={() => saveSection(activeSec)}
															placeholder="e.g. JavaScript"
															class="flex-1 bg-transparent text-xs text-zinc-850 dark:text-zinc-200 focus:outline-none"
														/>
														<button
															type="button"
															onclick={() => {
																activeSec.content.skills = (activeSec.content.skills || []).filter((_: any, i: number) => i !== index);
																saveSection(activeSec);
															}}
															class="p-0.5 text-zinc-400 hover:text-rose-505 transition-colors shrink-0"
														>
															<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
														</button>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.skills = [...(activeSec.content.skills || []), ""];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Skill Tag
										</Button>
									</div>

								{:else if activeSec.type === "projects"}
									<div class="space-y-4">
										{#if !activeSec.content.items || activeSec.content.items.length === 0}
											<p class="text-xs text-zinc-550 italic py-6 text-center">No projects added yet.</p>
										{:else}
											<div class="space-y-4">
												{#each activeSec.content.items as item, index (index)}
													<div class="border border-zinc-200 dark:border-zinc-850 rounded-lg p-3 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-3">
														<div class="flex justify-between items-center">
															<span class="text-[10px] font-bold text-violet-500 uppercase tracking-wider">Entry #{index + 1}</span>
															<button
																type="button"
																onclick={() => {
																	activeSec.content.items = (activeSec.content.items || []).filter((_: any, i: number) => i !== index);
																	saveSection(activeSec);
																}}
																class="text-[9px] text-rose-500 hover:text-rose-600 font-bold uppercase"
															>
																Remove
															</button>
														</div>

														<div class="space-y-2">
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Project Name</label>
																<input
																	type="text"
																	value={item.name || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], name: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Your Role</label>
																<input
																	type="text"
																	value={item.role || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], role: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="grid grid-cols-2 gap-2">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">Start Date</label>
																	<input
																		type="text"
																		value={item.start_date || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], start_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">End Date</label>
																	<input
																		type="text"
																		value={item.end_date || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], end_date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Project URL</label>
																<input
																	type="text"
																	value={item.url || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], url: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Description</label>
																<textarea
																	value={item.description || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], description: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none h-20 resize-none"
																></textarea>
															</div>
														</div>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.items = [
													...(activeSec.content.items || []),
													{ name: "", role: "", start_date: "", end_date: "", description: "", url: "" }
												];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Project Entry
										</Button>
									</div>

								{:else if activeSec.type === "certifications"}
									<div class="space-y-4">
										{#if !activeSec.content.items || activeSec.content.items.length === 0}
											<p class="text-xs text-zinc-550 italic py-6 text-center">No certifications added yet.</p>
										{:else}
											<div class="space-y-4">
												{#each activeSec.content.items as item, index (index)}
													<div class="border border-zinc-200 dark:border-zinc-850 rounded-lg p-3 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-3">
														<div class="flex justify-between items-center">
															<span class="text-[10px] font-bold text-violet-500 uppercase tracking-wider">Entry #{index + 1}</span>
															<button
																type="button"
																onclick={() => {
																	activeSec.content.items = (activeSec.content.items || []).filter((_: any, i: number) => i !== index);
																	saveSection(activeSec);
																}}
																class="text-[9px] text-rose-500 hover:text-rose-600 font-bold uppercase"
															>
																Remove
															</button>
														</div>

														<div class="space-y-2">
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Certification Name</label>
																<input
																	type="text"
																	value={item.name || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], name: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="space-y-1">
																<label class="text-[9px] font-bold text-zinc-455 uppercase">Issuer</label>
																<input
																	type="text"
																	value={item.issuer || ""}
																	oninput={(e) => {
																		const updated = [...(activeSec.content.items || [])];
																		updated[index] = { ...updated[index], issuer: e.currentTarget.value };
																		activeSec.content.items = updated;
																	}}
																	onblur={() => saveSection(activeSec)}
																	class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-955 px-2.5 py-1.5 focus:outline-none"
																/>
															</div>
															<div class="grid grid-cols-2 gap-2">
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">Date</label>
																	<input
																		type="text"
																		value={item.date || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], date: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
																<div class="space-y-1">
																	<label class="text-[9px] font-bold text-zinc-455 uppercase">Credential URL</label>
																	<input
																		type="text"
																		value={item.url || ""}
																		oninput={(e) => {
																			const updated = [...(activeSec.content.items || [])];
																			updated[index] = { ...updated[index], url: e.currentTarget.value };
																			activeSec.content.items = updated;
																		}}
																		onblur={() => saveSection(activeSec)}
																		class="w-full text-xs rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2 py-1 focus:outline-none"
																	/>
																</div>
															</div>
														</div>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.items = [
													...(activeSec.content.items || []),
													{ name: "", issuer: "", date: "", url: "" }
												];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Certification
										</Button>
									</div>

								{:else if activeSec.type === "languages"}
									<div class="space-y-4">
										<label class="text-[10px] font-bold text-zinc-450 uppercase tracking-wider block">Languages</label>
										
										{#if !activeSec.content.languages || activeSec.content.languages.length === 0}
											<p class="text-xs text-zinc-550 italic py-6 text-center">No languages added yet.</p>
										{:else}
											<div class="flex flex-col gap-2">
												{#each activeSec.content.languages as langEntry, index (index)}
													<div class="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded p-2">
														<div class="grid grid-cols-2 gap-2 flex-1">
															<input
																type="text"
																value={langEntry.language}
																oninput={(e) => {
																	const updated = [...(activeSec.content.languages || [])];
																	updated[index] = { ...updated[index], language: e.currentTarget.value };
																	activeSec.content.languages = updated;
																}}
																onblur={() => saveSection(activeSec)}
																placeholder="e.g. English"
																class="w-full bg-transparent text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none border border-zinc-250 dark:border-zinc-800 rounded px-2 py-1 bg-white dark:bg-zinc-950"
															/>
															<input
																type="text"
																value={langEntry.proficiency}
																oninput={(e) => {
																	const updated = [...(activeSec.content.languages || [])];
																	updated[index] = { ...updated[index], proficiency: e.currentTarget.value };
																	activeSec.content.languages = updated;
																}}
																onblur={() => saveSection(activeSec)}
																placeholder="e.g. Native"
																class="w-full bg-transparent text-xs text-zinc-850 dark:text-zinc-200 focus:outline-none border border-zinc-250 dark:border-zinc-800 rounded px-2 py-1 bg-white dark:bg-zinc-950"
															/>
														</div>
														<button
															type="button"
															onclick={() => {
																activeSec.content.languages = (activeSec.content.languages || []).filter((_: any, i: number) => i !== index);
																saveSection(activeSec);
															}}
															class="p-1 text-zinc-400 hover:text-rose-500 transition-colors shrink-0"
														>
															<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
														</button>
													</div>
												{/each}
											</div>
										{/if}

										<Button
											type="button"
											variant="outline"
											size="sm"
											class="w-full text-xs border-dashed"
											onclick={() => {
												activeSec.content.languages = [...(activeSec.content.languages || []), { language: "", proficiency: "" }];
												saveSection(activeSec);
											}}
										>
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-3.5 h-3.5 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
											Add Language
										</Button>
									</div>

								{:else if activeSec.type === "custom"}
									<div class="space-y-4">
										<div class="space-y-1.5">
											<label for="ctitle-{activeSec.id}" class="text-[10px] font-bold text-zinc-450 uppercase">Section Title</label>
											<Input
												id="ctitle-{activeSec.id}"
												type="text"
												bind:value={activeSec.content.title}
												onblur={() => saveSection(activeSec)}
												class="text-xs font-semibold"
											/>
										</div>
										<div class="space-y-1.5">
											<label for="cdesc-{activeSec.id}" class="text-[10px] font-bold text-zinc-455 uppercase">Details / Description</label>
											<Textarea
												id="cdesc-{activeSec.id}"
												class="h-44 text-xs resize-none"
												bind:value={activeSec.content.description}
												onblur={() => saveSection(activeSec)}
											/>
										</div>
									</div>
								{/if}
							</div>
						{/if}
					{/if}
				</div>
			</aside>
		</div>
	</div>
{/if}

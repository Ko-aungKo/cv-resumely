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
	import ResumePreview from "$lib/features/resumes/components/ResumePreview.svelte";

	const resumeId = $derived(page.params.id as string);
	let isLoading = $state(true);
	let activeSectionId = $state<string | null>(null);
	let showAddMenu = $state(false);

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
					company: "Acme Corp",
					position: "Software Engineer",
					location: "New York, NY",
					start_date: "2023-01",
					end_date: "",
					is_current: true,
					description: "Developed and maintained web applications."
				};
				break;
			case "education":
				defaultContent = {
					school: "State University",
					degree: "Bachelor of Science",
					field_of_study: "Computer Science",
					location: "Boston, MA",
					start_date: "2018-09",
					end_date: "2022-05",
					is_current: false,
					description: "Graduated with Honors."
				};
				break;
			case "skills":
				defaultContent = {
					skills: ["TypeScript", "Svelte", "Node.js", "Tailwind CSS"]
				};
				break;
			case "projects":
				defaultContent = {
					name: "Personal Portfolio",
					role: "Lead Developer",
					start_date: "2023-06",
					end_date: "2023-08",
					description: "Built a fully responsive portfolio site.",
					url: "https://myportfolio.com"
				};
				break;
			case "certifications":
				defaultContent = {
					name: "AWS Certified Solutions Architect",
					issuer: "Amazon Web Services",
					date: "2024-01",
					url: ""
				};
				break;
			case "languages":
				defaultContent = {
					language: "English",
					proficiency: "Native"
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
			errorStore.addToast("Section saved successfully!", "success");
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
</script>

<svelte:head>
	<title>{resume ? `${resume.title} - Editor` : "Editor"} - CVBuilder</title>
</svelte:head>

{#if isLoading}
	<div class="flex h-[70vh] w-full flex-col items-center justify-center gap-4">
		<div class="h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-violet-600"></div>
		<p class="text-zinc-500 font-medium">Loading editor...</p>
	</div>
{:else if !resume}
	<div class="text-center py-12">
		<h2 class="text-xl font-bold text-zinc-900 dark:text-zinc-50">Resume not found</h2>
		<p class="text-zinc-500 mt-2">The resume might have been deleted.</p>
		<Button href="/dashboard" class="mt-4">Back to Dashboard</Button>
	</div>
{:else}
	<div class="flex flex-col gap-6">
		<!-- Top Bar -->
		<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
			<div>
				<div class="flex items-center gap-2 text-sm text-zinc-500 mb-1">
					<a href="/resumes" class="hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">Resumes</a>
					<span>/</span>
					<span class="text-zinc-800 dark:text-zinc-200 font-medium">{resume.title}</span>
				</div>
				<div class="flex items-center gap-3">
					<h1 class="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">{resume.title}</h1>
					<span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold {resume.is_published ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30'}">
						{resume.is_published ? "Published" : "Draft"}
					</span>
				</div>
			</div>

			<div class="flex items-center gap-2">
				<Button variant="outline" onclick={togglePublish}>
					{resume.is_published ? "Set to Draft" : "Publish Resume"}
				</Button>
				<Button href="/resumes">Back to List</Button>
			</div>
		</div>

		<!-- Main Workspace Grid -->
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
			<!-- Left Pane: Sections List & Editors -->
			<div class="lg:col-span-5 space-y-6">
				<div class="flex items-center justify-between">
					<h2 class="text-lg font-bold text-zinc-950 dark:text-zinc-50">Resume Sections</h2>
					<div class="relative">
						<Button onclick={() => (showAddMenu = !showAddMenu)} size="sm">
							<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4 mr-1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
							Add Section
						</Button>
						{#if showAddMenu}
							<!-- Dropdown Menu -->
							<div class="absolute right-0 mt-2 w-48 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg z-50 py-1">
								<button onclick={() => addSection("profile")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Profile / Summary</button>
								<button onclick={() => addSection("experience")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Work Experience</button>
								<button onclick={() => addSection("education")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Education</button>
								<button onclick={() => addSection("skills")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Skills</button>
								<button onclick={() => addSection("projects")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Projects</button>
								<button onclick={() => addSection("certifications")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Certifications</button>
								<button onclick={() => addSection("languages")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Languages</button>
								<button onclick={() => addSection("custom")} class="w-full text-left px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Custom Section</button>
							</div>
						{/if}
					</div>
				</div>

				{#if sections.length === 0}
					<div class="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg p-8 text-center text-zinc-500 bg-zinc-50/50 dark:bg-zinc-950/20">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-8 h-8 mx-auto mb-3 text-zinc-400"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
						<h3 class="font-semibold text-zinc-950 dark:text-zinc-50 mb-1">No sections added yet</h3>
						<p class="text-sm">Select "Add Section" above to start adding contents to your CV.</p>
					</div>
				{:else}
					<!-- Reorderable List of Sections -->
					<div
						use:dndzone={{ items: sections, flipDurationMs: 200, dragDisabled: activeSectionId !== null }}
						onconsider={handleConsider}
						onfinalize={handleFinalize}
						class="space-y-3 focus:outline-none"
					>
						{#each sections as section (section.id)}
							<div class="border border-zinc-200 dark:border-zinc-800 rounded-lg bg-card p-4 transition-shadow shadow-sm hover:shadow">
								<div class="flex items-center justify-between">
									<div class="flex items-center gap-3">
										{#if activeSectionId === null}
											<!-- Drag Handle -->
											<span class="cursor-grab text-zinc-400 hover:text-zinc-600 transition-colors">
												<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
											</span>
										{/if}
										<div>
											<span class="text-xs font-semibold text-violet-500 uppercase tracking-wide">{section.type}</span>
											<h3 class="font-bold text-zinc-900 dark:text-zinc-50 capitalize mt-0.5">
												{#if section.type === "experience"}{section.content.company || "Job Experience"}{:else if section.type === "education"}{section.content.school || "Education"}{:else if section.type === "projects"}{section.content.name || "Project"}{:else if section.type === "custom"}{section.content.title || "Custom Section"}{:else}{section.type}{/if}
											</h3>
										</div>
									</div>

									<div class="flex items-center gap-1.5">
										{#if activeSectionId === section.id}
											<Button onclick={() => (activeSectionId = null)} size="sm" variant="ghost">Close</Button>
										{:else}
											<Button onclick={() => (activeSectionId = section.id)} size="sm" variant="outline">Edit</Button>
										{/if}
										<Button onclick={() => deleteSection(section.id)} size="sm" variant="ghost" class="text-rose-500 hover:text-rose-600">Delete</Button>
									</div>
								</div>

								<!-- Expanded Edit Form inside card -->
								{#if activeSectionId === section.id}
									<div class="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
										{#if section.type === "profile"}
											<div class="space-y-1.5">
												<label for="summary-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Summary</label>
												<Textarea id="summary-{section.id}" class="h-28 resize-none" bind:value={section.content.summary} />
											</div>
										{:else if section.type === "experience"}
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="company-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Company</label>
													<Input id="company-{section.id}" type="text" bind:value={section.content.company} />
												</div>
												<div class="space-y-1.5">
													<label for="position-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Position</label>
													<Input id="position-{section.id}" type="text" bind:value={section.content.position} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="loc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Location</label>
													<Input id="loc-{section.id}" type="text" bind:value={section.content.location} />
												</div>
												<div class="space-y-1.5">
													<label for="start-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Start Date</label>
													<Input id="start-{section.id}" type="text" bind:value={section.content.start_date} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="end-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">End Date</label>
													<Input id="end-{section.id}" type="text" bind:value={section.content.end_date} disabled={section.content.is_current} />
												</div>
												<div class="flex items-center gap-2 pt-6">
													<input id="current-{section.id}" type="checkbox" bind:checked={section.content.is_current} />
													<label for="current-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Currently Employed</label>
												</div>
											</div>
											<div class="space-y-1.5">
												<label for="desc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Description / Achievements</label>
												<Textarea id="desc-{section.id}" class="h-24 resize-none" bind:value={section.content.description} />
											</div>
										{:else if section.type === "education"}
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="school-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">School / Institution</label>
													<Input id="school-{section.id}" type="text" bind:value={section.content.school} />
												</div>
												<div class="space-y-1.5">
													<label for="degree-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Degree</label>
													<Input id="degree-{section.id}" type="text" bind:value={section.content.degree} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="field-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Field of Study</label>
													<Input id="field-{section.id}" type="text" bind:value={section.content.field_of_study} />
												</div>
												<div class="space-y-1.5">
													<label for="eloc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Location</label>
													<Input id="eloc-{section.id}" type="text" bind:value={section.content.location} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="estart-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Start Date</label>
													<Input id="estart-{section.id}" type="text" bind:value={section.content.start_date} />
												</div>
												<div class="space-y-1.5">
													<label for="eend-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">End Date</label>
													<Input id="eend-{section.id}" type="text" bind:value={section.content.end_date} />
												</div>
											</div>
											<div class="space-y-1.5">
												<label for="edesc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Description</label>
												<Textarea id="edesc-{section.id}" class="h-20 resize-none" bind:value={section.content.description} />
											</div>
										{:else if section.type === "skills"}
											<div class="space-y-1.5">
												<label for="skills-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Skills (Comma Separated)</label>
												<Input
													id="skills-{section.id}"
													type="text"
													value={Array.isArray(section.content.skills) ? section.content.skills.join(", ") : ""}
													oninput={(e) => {
														section.content.skills = e.currentTarget.value.split(",").map(s => s.trim()).filter(s => s.length > 0);
													}}
												/>
											</div>
										{:else if section.type === "projects"}
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="pname-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Project Name</label>
													<Input id="pname-{section.id}" type="text" bind:value={section.content.name} />
												</div>
												<div class="space-y-1.5">
													<label for="prole-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Your Role</label>
													<Input id="prole-{section.id}" type="text" bind:value={section.content.role} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="pstart-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Start Date</label>
													<Input id="pstart-{section.id}" type="text" bind:value={section.content.start_date} />
												</div>
												<div class="space-y-1.5">
													<label for="pend-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">End Date</label>
													<Input id="pend-{section.id}" type="text" bind:value={section.content.end_date} />
												</div>
											</div>
											<div class="space-y-1.5">
												<label for="purl-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Project URL</label>
												<Input id="purl-{section.id}" type="text" bind:value={section.content.url} />
											</div>
											<div class="space-y-1.5">
												<label for="pdesc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Description</label>
												<Textarea id="pdesc-{section.id}" class="h-20 resize-none" bind:value={section.content.description} />
											</div>
										{:else if section.type === "certifications"}
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="cname-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Name</label>
													<Input id="cname-{section.id}" type="text" bind:value={section.content.name} />
												</div>
												<div class="space-y-1.5">
													<label for="cissuer-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Issuer</label>
													<Input id="cissuer-{section.id}" type="text" bind:value={section.content.issuer} />
												</div>
											</div>
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="cdate-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Date</label>
													<Input id="cdate-{section.id}" type="text" bind:value={section.content.date} />
												</div>
												<div class="space-y-1.5">
													<label for="curl-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Credential URL</label>
													<Input id="curl-{section.id}" type="text" bind:value={section.content.url} />
												</div>
											</div>
										{:else if section.type === "languages"}
											<div class="grid grid-cols-2 gap-3">
												<div class="space-y-1.5">
													<label for="lang-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Language</label>
													<Input id="lang-{section.id}" type="text" bind:value={section.content.language} />
												</div>
												<div class="space-y-1.5">
													<label for="prof-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Proficiency</label>
													<Input id="prof-{section.id}" type="text" bind:value={section.content.proficiency} />
												</div>
											</div>
										{:else if section.type === "custom"}
											<div class="space-y-1.5">
												<label for="ctitle-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Section Title</label>
												<Input id="ctitle-{section.id}" type="text" bind:value={section.content.title} />
											</div>
											<div class="space-y-1.5">
												<label for="cdesc-{section.id}" class="text-xs font-semibold text-zinc-500 uppercase">Description / Details</label>
												<Textarea id="cdesc-{section.id}" class="h-24 resize-none" bind:value={section.content.description} />
											</div>
										{/if}

										<div class="flex justify-end pt-2">
											<Button onclick={() => saveSection(section)} size="sm">
												Save Changes
											</Button>
										</div>
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Right Pane: Live Premium Preview -->
			<div class="lg:col-span-7 flex flex-col gap-4">
				<div class="flex items-center justify-between">
					<h2 class="text-lg font-bold text-zinc-950 dark:text-zinc-50">Live Resume Preview</h2>
					<div class="flex items-center gap-2">
						<span class="text-xs text-zinc-400">Template Style</span>
						<select
							value={resume.template}
							onchange={async (e) => {
								try {
									await resumesStore.updateResume(resume.id, {
										title: resume.title,
										template: e.currentTarget.value,
										settings: {
											...(resume.settings || {}),
											template: e.currentTarget.value
										}
									});
								} catch {}
							}}
							class="text-xs rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-1.5 px-3 focus:outline-none"
						>
							<option value="f8d83962-d9b8-4c6e-821f-818a7b420001">Minimalist Classic</option>
							<option value="f8d83962-d9b8-4c6e-821f-818a7b420002">Modern Executive</option>
							<option value="f8d83962-d9b8-4c6e-821f-818a7b420003">Creative Minimal</option>
						</select>
					</div>
				</div>

				<ResumePreview {resume} {sections} />
			</div>
		</div>
	</div>
{/if}

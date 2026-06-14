<script lang="ts">
	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Textarea } from "$lib/components/ui/textarea/index.js";
	import * as Select from "$lib/components/ui/select/index.js";
	import FormField from "$lib/components/FormField.svelte";
	import { superForm, defaults, type SuperValidated } from "sveltekit-superforms";
	import { zod4 } from "sveltekit-superforms/adapters";
	import { updateResumeSchema } from "../schemas/index.js";
	import { resumesStore } from "../stores/resumes.svelte.js";
	import { errorStore } from "$lib/stores/errors.svelte.js";
	import { RESUME_TEMPLATES } from "../../templates/templates.js";
	import type { UpdateResumePayload } from "../types/index.js";
	import type { Resume } from "$lib/types/resources.js";

	let { open = $bindable(false), resume, onUpdate } = $props<{
		open: boolean;
		resume: Resume | null;
		onUpdate?: (resume: Resume) => void;
	}>();

	const { form, errors, enhance, reset, delayed, submitting } = superForm(
		defaults(zod4(updateResumeSchema as any)) as any as SuperValidated<UpdateResumePayload>,
		{
			SPA: true,
			validators: zod4(updateResumeSchema as any),
			onUpdate: async ({ form }) => {
				if (!form.valid || !resume) return;
				
				try {
					const updated = await resumesStore.updateResume(resume.id, form.data);
					errorStore.addToast("Resume updated successfully!", "success");
					open = false;
					onUpdate?.(updated);
				} catch (err: any) {
					if (err.status === 422 && err.errors) {
						Object.entries(err.errors).forEach(([field, msgs]) => {
							const message = (msgs as string[])[0];
							if (message) {
								if (field === "title") $errors.title = [message];
								if (field === "description") $errors.description = [message];
								if (field === "template") $errors.template = [message];
							}
						});
					} else {
						errorStore.addToast(err.message || "Failed to update resume.", "error");
					}
				}
			}
		}
	);

	// Load resume values into form on open
	$effect(() => {
		if (open && resume) {
			reset();
			$form.title = resume.title;
			$form.description = resume.description || "";
			$form.template = resume.template;
		}
	});

	const isLoading = $derived($submitting || $delayed || resumesStore.isLoading);

	// Get select trigger display text
	const selectedTemplateLabel = $derived(
		RESUME_TEMPLATES.find(t => t.id === $form.template)?.name || "Select a template"
	);
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-[500px]">
		<Dialog.Header>
			<Dialog.Title class="text-xl font-bold">Edit Resume Details</Dialog.Title>
			<Dialog.Description class="text-zinc-500">
				Update the details and design template for your resume.
			</Dialog.Description>
		</Dialog.Header>

		<form method="POST" use:enhance class="space-y-4 py-4">
			<FormField id="edit-title" label="Resume Title" error={$errors.title?.[0]}>
				<Input
					id="edit-title"
					type="text"
					placeholder="e.g., Software Engineer CV"
					disabled={isLoading}
					bind:value={$form.title}
				/>
			</FormField>

			<FormField id="edit-description" label="Description (Optional)" error={$errors.description?.[0]}>
				<Textarea
					id="edit-description"
					placeholder="e.g., Targetting senior full-stack roles in tech startups"
					class="resize-none h-20"
					disabled={isLoading}
					bind:value={$form.description}
				/>
			</FormField>

			<FormField id="edit-template" label="Design Template" error={$errors.template?.[0]}>
				<Select.Root
					type="single"
					bind:value={$form.template}
					disabled={isLoading}
				>
					<Select.Trigger class="w-full">
						{selectedTemplateLabel}
					</Select.Trigger>
					<Select.Content>
						{#each RESUME_TEMPLATES as template (template.id)}
							<Select.Item value={template.id} label={template.name}>
								<div class="flex flex-col items-start text-left">
									<span class="font-medium text-sm">{template.name}</span>
									<span class="text-xs text-zinc-500">{template.description}</span>
								</div>
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</FormField>

			<Dialog.Footer class="pt-4 gap-2 sm:gap-0">
				<Button
					type="button"
					variant="outline"
					disabled={isLoading}
					onclick={() => (open = false)}
				>
					Cancel
				</Button>
				<Button type="submit" disabled={isLoading}>
					{#if isLoading}
						<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
							<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
						</svg>
						Saving...
					{:else}
						Save Changes
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

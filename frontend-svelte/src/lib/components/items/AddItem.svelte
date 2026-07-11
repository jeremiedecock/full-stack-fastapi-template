<script lang="ts">
	import PlusIcon from "@lucide/svelte/icons/plus"
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { type ItemCreate, ItemsService } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import * as Dialog from "$lib/components/ui/dialog/index.js"
	import { Input } from "$lib/components/ui/input/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import {
		FormItem,
		FormLabel,
		FormMessage,
	} from "$lib/components/form/index.js"
	import { handleError } from "$lib/api"
	import { createForm } from "$lib/form.svelte.js"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	const formSchema = z.object({
		title: z.string().min(1, { message: "Title is required" }),
		description: z.string().optional(),
	})

	let isOpen = $state(false)
	const queryClient = useQueryClient()

	const form = createForm(formSchema, () => ({
		title: "",
		description: "",
	}))

	const mutation = createMutation(() => ({
		mutationFn: (data: ItemCreate) => ItemsService.createItem({ body: data }),
		onSuccess: () => {
			showSuccessToast("Item created successfully")
			form.reset()
			isOpen = false
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["items"] })
		},
	}))

	const onSubmit = form.submit((data) => {
		mutation.mutate(data)
	})
</script>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button class="my-4" {...props}>
				<PlusIcon class="mr-2" />
				Add Item
			</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Add Item</Dialog.Title>
			<Dialog.Description>
				Fill in the details to add a new item.
			</Dialog.Description>
		</Dialog.Header>
		<form onsubmit={onSubmit}>
			<div class="grid gap-4 py-4">
				<FormItem>
					<FormLabel error={!!form.errors.title}>
						Title <span class="text-destructive">*</span>
					</FormLabel>
					<Input
						placeholder="Title"
						type="text"
						required
						bind:value={form.values.title}
						aria-invalid={!!form.errors.title}
						onblur={() => form.blur("title")}
						oninput={() => form.input("title")}
					/>
					<FormMessage message={form.errors.title} />
				</FormItem>

				<FormItem>
					<FormLabel error={!!form.errors.description}>Description</FormLabel>
					<Input
						placeholder="Description"
						type="text"
						bind:value={form.values.description}
						aria-invalid={!!form.errors.description}
						onblur={() => form.blur("description")}
						oninput={() => form.input("description")}
					/>
					<FormMessage message={form.errors.description} />
				</FormItem>
			</div>

			<Dialog.Footer>
				<Dialog.Close>
					{#snippet child({ props })}
						<Button variant="outline" disabled={mutation.isPending} {...props}>
							Cancel
						</Button>
					{/snippet}
				</Dialog.Close>
				<LoadingButton type="submit" loading={mutation.isPending}>
					Save
				</LoadingButton>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

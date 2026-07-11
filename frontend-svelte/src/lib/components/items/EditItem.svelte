<script lang="ts">
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { type ItemPublic, ItemsService } from "$lib/client"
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

	let {
		item,
		open = $bindable(false),
		onSuccess,
	}: {
		item: ItemPublic
		open?: boolean
		onSuccess: () => void
	} = $props()

	const queryClient = useQueryClient()

	const form = createForm(formSchema, () => ({
		title: item.title,
		description: item.description ?? undefined,
	}))

	const mutation = createMutation(() => ({
		mutationFn: (data: z.infer<typeof formSchema>) =>
			ItemsService.updateItem({ path: { id: item.id }, body: data }),
		onSuccess: () => {
			showSuccessToast("Item updated successfully")
			open = false
			onSuccess()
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

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<form onsubmit={onSubmit}>
			<Dialog.Header>
				<Dialog.Title>Edit Item</Dialog.Title>
				<Dialog.Description>Update the item details below.</Dialog.Description>
			</Dialog.Header>
			<div class="grid gap-4 py-4">
				<FormItem>
					<FormLabel error={!!form.errors.title}>
						Title <span class="text-destructive">*</span>
					</FormLabel>
					<Input
						placeholder="Title"
						type="text"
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

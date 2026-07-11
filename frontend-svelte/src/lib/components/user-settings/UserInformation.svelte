<script lang="ts">
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { UsersService, type UserUpdateMe } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import { Input } from "$lib/components/ui/input/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import {
		FormItem,
		FormLabel,
		FormMessage,
	} from "$lib/components/form/index.js"
	import { cn } from "$lib/utils.js"
	import { handleError } from "$lib/api"
	import useAuth from "$lib/auth.svelte.js"
	import { createForm } from "$lib/form.svelte.js"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	const formSchema = z.object({
		full_name: z.string().max(30).optional(),
		email: z.email({ message: "Invalid email address" }),
	})

	const queryClient = useQueryClient()
	const auth = useAuth()
	let editMode = $state(false)

	const form = createForm(formSchema, () => ({
		full_name: auth.user?.full_name ?? undefined,
		email: auth.user?.email ?? "",
	}))

	const toggleEditMode = () => {
		editMode = !editMode
	}

	const mutation = createMutation(() => ({
		mutationFn: (data: UserUpdateMe) =>
			UsersService.updateUserMe({ body: data }),
		onSuccess: () => {
			showSuccessToast("User updated successfully")
			toggleEditMode()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries()
		},
	}))

	const onSubmit = form.submit((data) => {
		const updateData: UserUpdateMe = {}

		// only include fields that have changed
		if (data.full_name !== auth.user?.full_name) {
			updateData.full_name = data.full_name
		}
		if (data.email !== auth.user?.email) {
			updateData.email = data.email
		}

		mutation.mutate(updateData)
	})

	const onCancel = () => {
		form.reset()
		toggleEditMode()
	}
</script>

<div class="max-w-md">
	<h3 class="text-lg font-semibold py-4">User Information</h3>
	<form onsubmit={onSubmit} class="flex flex-col gap-4">
		<FormItem>
			<FormLabel error={!!form.errors.full_name}>Full name</FormLabel>
			{#if editMode}
				<Input
					type="text"
					bind:value={form.values.full_name}
					aria-invalid={!!form.errors.full_name}
					onblur={() => form.blur("full_name")}
					oninput={() => form.input("full_name")}
				/>
				<FormMessage message={form.errors.full_name} />
			{:else}
				<p
					class={cn(
						"py-2 truncate max-w-sm",
						!form.values.full_name && "text-muted-foreground",
					)}
				>
					{form.values.full_name || "N/A"}
				</p>
			{/if}
		</FormItem>

		<FormItem>
			<FormLabel error={!!form.errors.email}>Email</FormLabel>
			{#if editMode}
				<Input
					type="email"
					bind:value={form.values.email}
					aria-invalid={!!form.errors.email}
					onblur={() => form.blur("email")}
					oninput={() => form.input("email")}
				/>
				<FormMessage message={form.errors.email} />
			{:else}
				<p class="py-2 truncate max-w-sm">{form.values.email}</p>
			{/if}
		</FormItem>

		<div class="flex gap-3">
			{#if editMode}
				<LoadingButton
					type="submit"
					loading={mutation.isPending}
					disabled={!form.isDirty}
				>
					Save
				</LoadingButton>
				<Button
					type="button"
					variant="outline"
					onclick={onCancel}
					disabled={mutation.isPending}
				>
					Cancel
				</Button>
			{:else}
				<Button type="button" onclick={toggleEditMode}>Edit</Button>
			{/if}
		</div>
	</form>
</div>

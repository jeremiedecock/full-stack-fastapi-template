<script lang="ts">
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"

	import { UsersService } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import * as Dialog from "$lib/components/ui/dialog/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import { handleError } from "$lib/api"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	let {
		id,
		open = $bindable(false),
		onSuccess,
	}: {
		id: string
		open?: boolean
		onSuccess: () => void
	} = $props()

	const queryClient = useQueryClient()

	const mutation = createMutation(() => ({
		mutationFn: (id: string) =>
			UsersService.deleteUser({ path: { user_id: id } }),
		onSuccess: () => {
			showSuccessToast("The user was deleted successfully")
			open = false
			onSuccess()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries()
		},
	}))

	const onSubmit = (e: Event) => {
		e.preventDefault()
		mutation.mutate(id)
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<form onsubmit={onSubmit}>
			<Dialog.Header>
				<Dialog.Title>Delete User</Dialog.Title>
				<Dialog.Description>
					All items associated with this user will also be <strong
						>permanently deleted.</strong
					> Are you sure? You will not be able to undo this action.
				</Dialog.Description>
			</Dialog.Header>

			<Dialog.Footer class="mt-4">
				<Dialog.Close>
					{#snippet child({ props })}
						<Button variant="outline" disabled={mutation.isPending} {...props}>
							Cancel
						</Button>
					{/snippet}
				</Dialog.Close>
				<LoadingButton
					variant="destructive"
					type="submit"
					loading={mutation.isPending}
				>
					Delete
				</LoadingButton>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

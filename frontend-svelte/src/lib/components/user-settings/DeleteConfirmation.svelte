<script lang="ts">
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"

	import { UsersService } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import * as Dialog from "$lib/components/ui/dialog/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import { handleError } from "$lib/api"
	import { logout } from "$lib/auth.svelte.js"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	const queryClient = useQueryClient()

	const mutation = createMutation(() => ({
		mutationFn: () => UsersService.deleteUserMe(),
		onSuccess: () => {
			showSuccessToast("Your account has been successfully deleted")
			logout()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["currentUser"] })
		},
	}))

	const onSubmit = (e: Event) => {
		e.preventDefault()
		mutation.mutate()
	}
</script>

<Dialog.Root>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button variant="destructive" class="mt-3" {...props}>
				Delete Account
			</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content>
		<form onsubmit={onSubmit}>
			<Dialog.Header>
				<Dialog.Title>Confirmation Required</Dialog.Title>
				<Dialog.Description>
					All your account data will be <strong>permanently deleted.</strong> If
					you are sure, please click <strong>"Confirm"</strong> to proceed. This
					action cannot be undone.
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

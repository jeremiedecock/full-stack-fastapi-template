<script lang="ts">
  import { Dialog } from "bits-ui"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { UsersService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"
  import { goto } from "$app/navigation"

  let open = $state(false)
  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: () => UsersService.deleteUserMe(),
    onSuccess: () => {
      showSuccessToast("Your account has been successfully deleted")
      localStorage.removeItem("access_token")
      goto("/login")
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] })
    },
  })

  function handleSubmit(e: Event) {
    e.preventDefault()
    $mutation.mutate()
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger>
    <Button variant="destructive" class="mt-3">Delete Account</Button>
  </Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg"
    >
      <form onsubmit={handleSubmit}>
        <Dialog.Title class="text-lg font-semibold">Confirmation Required</Dialog.Title>
        <Dialog.Description class="text-sm text-muted-foreground mt-2">
          All your account data will be <strong>permanently deleted.</strong> If you
          are sure, please click <strong>"Confirm"</strong> to proceed. This action
          cannot be undone.
        </Dialog.Description>

        <div class="flex justify-end gap-2 mt-6">
          <Dialog.Close>
            <Button variant="outline" type="button" disabled={$mutation.isPending}>
              Cancel
            </Button>
          </Dialog.Close>
          <LoadingButton
            variant="destructive"
            type="submit"
            loading={$mutation.isPending}
          >
            Delete
          </LoadingButton>
        </div>
      </form>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

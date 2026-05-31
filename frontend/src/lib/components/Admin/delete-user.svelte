<script lang="ts">
  import { Dialog } from "bits-ui"
  import { Trash2 } from "lucide-svelte"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { UsersService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  type Props = { id: string; onSuccess: () => void }
  let { id, onSuccess }: Props = $props()

  let open = $state(false)
  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: () => UsersService.deleteUser({ userId: id }),
    onSuccess: () => {
      showSuccessToast("The user was deleted successfully")
      open = false
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries()
    },
  })

  function handleSubmit(e: Event) {
    e.preventDefault()
    $mutation.mutate()
  }
</script>

<button
  type="button"
  onclick={() => (open = true)}
  class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10"
>
  <Trash2 class="size-4" />
  Delete User
</button>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg"
    >
      <form onsubmit={handleSubmit}>
        <Dialog.Title class="text-lg font-semibold">Delete User</Dialog.Title>
        <Dialog.Description class="text-sm text-muted-foreground mt-2">
          All items associated with this user will also be
          <strong>permanently deleted.</strong> Are you sure? You will not be able
          to undo this action.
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

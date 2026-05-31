<script lang="ts">
  import { Dialog } from "bits-ui"
  import { Pencil } from "lucide-svelte"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { type ItemPublic, ItemsService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  type Props = { item: ItemPublic; onSuccess: () => void }
  let { item, onSuccess }: Props = $props()

  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
  })

  let open = $state(false)
  let title = $state(item.title)
  let description = $state(item.description ?? "")
  let errors = $state<Record<string, string>>({})

  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: (data: { title: string; description?: string }) =>
      ItemsService.updateItem({ id: item.id, requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Item updated successfully")
      open = false
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })

  function validate() {
    const result = schema.safeParse({
      title,
      description: description || undefined,
    })
    if (!result.success) {
      errors = Object.fromEntries(
        Object.entries(result.error.flatten().fieldErrors).map(([k, v]) => [
          k,
          v?.[0] ?? "",
        ]),
      )
      return null
    }
    errors = {}
    return result.data
  }

  function handleSubmit(e: Event) {
    e.preventDefault()
    const data = validate()
    if (!data || $mutation.isPending) return
    $mutation.mutate(data)
  }
</script>

<button
  type="button"
  onclick={() => (open = true)}
  class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
>
  <Pencil class="size-4" />
  Edit Item
</button>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg"
    >
      <Dialog.Title class="text-lg font-semibold">Edit Item</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground mt-1 mb-4">
        Update the item details below.
      </Dialog.Description>

      <form onsubmit={handleSubmit} class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <Label for="edit-title">Title <span class="text-destructive">*</span></Label>
          <Input id="edit-title" placeholder="Title" bind:value={title} />
          {#if errors.title}
            <p class="text-xs text-destructive">{errors.title}</p>
          {/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="edit-description">Description</Label>
          <Input id="edit-description" placeholder="Description" bind:value={description} />
        </div>

        <div class="flex justify-end gap-2 mt-2">
          <Dialog.Close>
            <Button variant="outline" type="button" disabled={$mutation.isPending}>
              Cancel
            </Button>
          </Dialog.Close>
          <LoadingButton type="submit" loading={$mutation.isPending}>
            Save
          </LoadingButton>
        </div>
      </form>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

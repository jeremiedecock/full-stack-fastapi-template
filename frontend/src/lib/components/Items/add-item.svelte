<script lang="ts">
  import { Dialog } from "bits-ui"
  import { Plus } from "lucide-svelte"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { type ItemCreate, ItemsService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
  })

  let open = $state(false)
  let title = $state("")
  let description = $state("")
  let errors = $state<Record<string, string>>({})

  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: (data: ItemCreate) =>
      ItemsService.createItem({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Item created successfully")
      title = ""
      description = ""
      errors = {}
      open = false
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })

  function validate() {
    const result = schema.safeParse({ title, description: description || undefined })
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

<Dialog.Root bind:open>
  <Dialog.Trigger>
    <Button class="my-4">
      <Plus class="mr-2 size-4" />
      Add Item
    </Button>
  </Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
    />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg"
    >
      <Dialog.Title class="text-lg font-semibold">Add Item</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground mt-1 mb-4">
        Fill in the details to add a new item.
      </Dialog.Description>

      <form onsubmit={handleSubmit} class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <Label for="title">Title <span class="text-destructive">*</span></Label>
          <Input id="title" placeholder="Title" bind:value={title} required />
          {#if errors.title}
            <p class="text-xs text-destructive">{errors.title}</p>
          {/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="description">Description</Label>
          <Input id="description" placeholder="Description" bind:value={description} />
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

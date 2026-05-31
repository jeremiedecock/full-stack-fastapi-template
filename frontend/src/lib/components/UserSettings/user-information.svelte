<script lang="ts">
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { UsersService, type UserPublic, type UserUpdateMe } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError, cn } from "@/lib/utils"

  type Props = { user: UserPublic }
  let { user }: Props = $props()

  const schema = z.object({
    full_name: z.string().max(30).optional(),
    email: z.string().email("Invalid email address"),
  })

  let editMode = $state(false)
  let full_name = $state(user.full_name ?? "")
  let email = $state(user.email)
  let errors = $state<Record<string, string>>({})

  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: (data: UserUpdateMe) =>
      UsersService.updateUserMe({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("User updated successfully")
      editMode = false
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries()
    },
  })

  function validate() {
    const result = schema.safeParse({
      full_name: full_name || undefined,
      email,
    })
    if (!result.success) {
      errors = Object.fromEntries(
        Object.entries(result.error.flatten().fieldErrors).map(([k, v]) => [k, v?.[0] ?? ""]),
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
    const updateData: UserUpdateMe = {}
    if (data.full_name !== user.full_name) updateData.full_name = data.full_name
    if (data.email !== user.email) updateData.email = data.email
    mutation.mutate(updateData)
  }

  function handleCancel() {
    full_name = user.full_name ?? ""
    email = user.email
    errors = {}
    editMode = false
  }
</script>

<div class="max-w-md">
  <h3 class="text-lg font-semibold py-4">User Information</h3>
  <form onsubmit={handleSubmit} class="flex flex-col gap-4">
    <div class="flex flex-col gap-1.5">
      <Label for="full-name">Full name</Label>
      {#if editMode}
        <Input id="full-name" type="text" bind:value={full_name} />
        {#if errors.full_name}<p class="text-xs text-destructive">{errors.full_name}</p>{/if}
      {:else}
        <p class={cn("py-2 truncate max-w-sm", !full_name && "text-muted-foreground")}>
          {full_name || "N/A"}
        </p>
      {/if}
    </div>

    <div class="flex flex-col gap-1.5">
      <Label for="email">Email</Label>
      {#if editMode}
        <Input id="email" type="email" bind:value={email} />
        {#if errors.email}<p class="text-xs text-destructive">{errors.email}</p>{/if}
      {:else}
        <p class="py-2 truncate max-w-sm">{email}</p>
      {/if}
    </div>

    <div class="flex gap-2 mt-2">
      {#if editMode}
        <Button type="button" variant="outline" onclick={handleCancel}>
          Cancel
        </Button>
        <LoadingButton type="submit" loading={$mutation.isPending}>
          Save
        </LoadingButton>
      {:else}
        <Button type="button" onclick={() => (editMode = true)}>Edit</Button>
      {/if}
    </div>
  </form>
</div>

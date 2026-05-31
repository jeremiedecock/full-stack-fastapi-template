<script lang="ts">
  import { Dialog } from "bits-ui"
  import { Pencil } from "lucide-svelte"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { type UserPublic, UsersService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import Checkbox from "@/lib/components/ui/checkbox.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  type Props = { user: UserPublic; onSuccess: () => void }
  let { user, onSuccess }: Props = $props()

  const schema = z
    .object({
      email: z.string().email("Invalid email address"),
      full_name: z.string().optional(),
      password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .optional()
        .or(z.literal("")),
      confirm_password: z.string().optional(),
      is_superuser: z.boolean().optional(),
      is_active: z.boolean().optional(),
    })
    .refine((d) => !d.password || d.password === d.confirm_password, {
      message: "The passwords don't match",
      path: ["confirm_password"],
    })

  let open = $state(false)
  let email = $state(user.email)
  let full_name = $state(user.full_name ?? "")
  let password = $state("")
  let confirm_password = $state("")
  let is_superuser = $state(user.is_superuser)
  let is_active = $state(user.is_active)
  let errors = $state<Record<string, string>>({})

  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: (data: any) =>
      UsersService.updateUser({ userId: user.id, requestBody: data }),
    onSuccess: () => {
      showSuccessToast("User updated successfully")
      open = false
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  function validate() {
    const data = { email, full_name: full_name || undefined, password: password || undefined, confirm_password, is_superuser, is_active }
    const result = schema.safeParse(data)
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
    const { confirm_password: _, ...submitData } = data
    if (!submitData.password) delete submitData.password
    $mutation.mutate(submitData)
  }
</script>

<button
  type="button"
  onclick={() => (open = true)}
  class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
>
  <Pencil class="size-4" />
  Edit User
</button>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg max-h-[90vh] overflow-y-auto"
    >
      <Dialog.Title class="text-lg font-semibold">Edit User</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground mt-1 mb-4">
        Update the user details below.
      </Dialog.Description>

      <form onsubmit={handleSubmit} class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <Label for="edit-email">Email</Label>
          <Input id="edit-email" type="email" bind:value={email} />
          {#if errors.email}<p class="text-xs text-destructive">{errors.email}</p>{/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="edit-full-name">Full Name</Label>
          <Input id="edit-full-name" bind:value={full_name} />
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="edit-password">New Password (optional)</Label>
          <PasswordInput id="edit-password" placeholder="Leave blank to keep current" bind:value={password} />
          {#if errors.password}<p class="text-xs text-destructive">{errors.password}</p>{/if}
        </div>

        {#if password}
          <div class="flex flex-col gap-1.5">
            <Label for="edit-confirm-password">Confirm Password</Label>
            <PasswordInput id="edit-confirm-password" placeholder="••••••••" bind:value={confirm_password} />
            {#if errors.confirm_password}<p class="text-xs text-destructive">{errors.confirm_password}</p>{/if}
          </div>
        {/if}

        <div class="flex items-center gap-2">
          <Checkbox id="edit-superuser" bind:checked={is_superuser} />
          <Label for="edit-superuser">Is superuser</Label>
        </div>

        <div class="flex items-center gap-2">
          <Checkbox id="edit-active" bind:checked={is_active} />
          <Label for="edit-active">Is active</Label>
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

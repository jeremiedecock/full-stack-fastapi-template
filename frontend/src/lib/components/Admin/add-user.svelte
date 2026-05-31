<script lang="ts">
  import { Dialog } from "bits-ui"
  import { Plus } from "lucide-svelte"
  import { createMutation, useQueryClient } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { type UserCreate, UsersService } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import Checkbox from "@/lib/components/ui/checkbox.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z
    .object({
      email: z.string().email("Invalid email address"),
      full_name: z.string().optional(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      confirm_password: z.string().min(1, "Please confirm your password"),
      is_superuser: z.boolean(),
      is_active: z.boolean(),
    })
    .refine((d) => d.password === d.confirm_password, {
      message: "The passwords don't match",
      path: ["confirm_password"],
    })

  type FormData = z.infer<typeof schema>

  let open = $state(false)
  let form = $state<FormData>({
    email: "",
    full_name: "",
    password: "",
    confirm_password: "",
    is_superuser: false,
    is_active: false,
  })
  let errors = $state<Partial<Record<keyof FormData, string>>>({})

  const queryClient = useQueryClient()

  const mutation = createMutation({
    mutationFn: (data: UserCreate) =>
      UsersService.createUser({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("User created successfully")
      form = {
        email: "",
        full_name: "",
        password: "",
        confirm_password: "",
        is_superuser: false,
        is_active: false,
      }
      errors = {}
      open = false
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  function validate() {
    const result = schema.safeParse(form)
    if (!result.success) {
      errors = Object.fromEntries(
        Object.entries(result.error.flatten().fieldErrors).map(([k, v]) => [
          k,
          v?.[0] ?? "",
        ]),
      ) as any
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
    $mutation.mutate(submitData)
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger>
    <Button class="my-4">
      <Plus class="mr-2 size-4" />
      Add User
    </Button>
  </Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
    <Dialog.Content
      class="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg max-h-[90vh] overflow-y-auto"
    >
      <Dialog.Title class="text-lg font-semibold">Add User</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground mt-1 mb-4">
        Fill in the form below to add a new user to the system.
      </Dialog.Description>

      <form onsubmit={handleSubmit} class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <Label for="email">Email <span class="text-destructive">*</span></Label>
          <Input id="email" type="email" placeholder="Email" bind:value={form.email} />
          {#if errors.email}<p class="text-xs text-destructive">{errors.email}</p>{/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="full_name">Full Name</Label>
          <Input id="full_name" placeholder="Full name" bind:value={form.full_name} />
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="password">Password <span class="text-destructive">*</span></Label>
          <PasswordInput id="password" placeholder="••••••••" bind:value={form.password} />
          {#if errors.password}<p class="text-xs text-destructive">{errors.password}</p>{/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <Label for="confirm_password">Confirm Password <span class="text-destructive">*</span></Label>
          <PasswordInput id="confirm_password" placeholder="••••••••" bind:value={form.confirm_password} />
          {#if errors.confirm_password}<p class="text-xs text-destructive">{errors.confirm_password}</p>{/if}
        </div>

        <div class="flex items-center gap-2">
          <Checkbox id="is_superuser" bind:checked={form.is_superuser} />
          <Label for="is_superuser">Is superuser</Label>
        </div>

        <div class="flex items-center gap-2">
          <Checkbox id="is_active" bind:checked={form.is_active} />
          <Label for="is_active">Is active</Label>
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

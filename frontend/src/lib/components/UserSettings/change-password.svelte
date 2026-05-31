<script lang="ts">
  import { createMutation } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { type UpdatePassword, UsersService } from "@/client"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z
    .object({
      current_password: z.string().min(8, "Password must be at least 8 characters"),
      new_password: z.string().min(8, "Password must be at least 8 characters"),
      confirm_password: z.string().min(1, "Password confirmation is required"),
    })
    .refine((d) => d.new_password === d.confirm_password, {
      message: "The passwords don't match",
      path: ["confirm_password"],
    })

  type FormData = z.infer<typeof schema>

  let form = $state<FormData>({
    current_password: "",
    new_password: "",
    confirm_password: "",
  })
  let errors = $state<Partial<Record<keyof FormData, string>>>({})

  const mutation = createMutation({
    mutationFn: (data: UpdatePassword) =>
      UsersService.updatePasswordMe({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Password updated successfully")
      form = { current_password: "", new_password: "", confirm_password: "" }
      errors = {}
    },
    onError: handleError.bind(showErrorToast),
  })

  function validate() {
    const result = schema.safeParse(form)
    if (!result.success) {
      errors = Object.fromEntries(
        Object.entries(result.error.flatten().fieldErrors).map(([k, v]) => [k, v?.[0] ?? ""]),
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
    $mutation.mutate(data)
  }
</script>

<div class="max-w-md">
  <h3 class="text-lg font-semibold py-4">Change Password</h3>
  <form onsubmit={handleSubmit} class="flex flex-col gap-4">
    <div class="flex flex-col gap-1.5">
      <Label for="current-password">Current Password</Label>
      <PasswordInput
        id="current-password"
        data-testid="current-password-input"
        placeholder="••••••••"
        bind:value={form.current_password}
      />
      {#if errors.current_password}<p class="text-xs text-destructive">{errors.current_password}</p>{/if}
    </div>

    <div class="flex flex-col gap-1.5">
      <Label for="new-password">New Password</Label>
      <PasswordInput
        id="new-password"
        data-testid="new-password-input"
        placeholder="••••••••"
        bind:value={form.new_password}
      />
      {#if errors.new_password}<p class="text-xs text-destructive">{errors.new_password}</p>{/if}
    </div>

    <div class="flex flex-col gap-1.5">
      <Label for="confirm-password">Confirm Password</Label>
      <PasswordInput
        id="confirm-password"
        placeholder="••••••••"
        bind:value={form.confirm_password}
      />
      {#if errors.confirm_password}<p class="text-xs text-destructive">{errors.confirm_password}</p>{/if}
    </div>

    <div class="mt-2">
      <LoadingButton type="submit" loading={$mutation.isPending}>
        Change Password
      </LoadingButton>
    </div>
  </form>
</div>

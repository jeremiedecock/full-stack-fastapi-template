<script lang="ts">
  import { createMutation } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { goto } from "$app/navigation"
  import { page } from "$app/stores"
  import { LoginService } from "@/client"
  import AuthLayout from "@/lib/components/Common/auth-layout.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const token = $derived($page.data.token as string)

  const schema = z
    .object({
      new_password: z.string().min(8, "Password must be at least 8 characters"),
      confirm_password: z.string().min(1, "Password confirmation is required"),
    })
    .refine((d) => d.new_password === d.confirm_password, {
      message: "The passwords don't match",
      path: ["confirm_password"],
    })

  let new_password = $state("")
  let confirm_password = $state("")
  let errors = $state<Record<string, string>>({})

  const mutation = createMutation({
    mutationFn: (data: { new_password: string; token: string }) =>
      LoginService.resetPassword({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Password updated successfully")
      goto("/login")
    },
    onError: handleError.bind(showErrorToast),
  })

  function validate() {
    const result = schema.safeParse({ new_password, confirm_password })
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
    $mutation.mutate({ new_password: data.new_password, token })
  }
</script>

<svelte:head><title>Reset Password - FastAPI Template</title></svelte:head>

<AuthLayout>
  <form onsubmit={handleSubmit} class="flex flex-col gap-6">
    <div class="flex flex-col items-center gap-2 text-center">
      <h1 class="text-2xl font-bold">Reset Password</h1>
    </div>

    <div class="grid gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="new-password">New Password</Label>
        <PasswordInput
          id="new-password"
          data-testid="new-password-input"
          placeholder="New Password"
          bind:value={new_password}
        />
        {#if errors.new_password}<p class="text-xs text-destructive">{errors.new_password}</p>{/if}
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="confirm-password">Confirm Password</Label>
        <PasswordInput
          id="confirm-password"
          placeholder="Confirm Password"
          bind:value={confirm_password}
        />
        {#if errors.confirm_password}<p class="text-xs text-destructive">{errors.confirm_password}</p>{/if}
      </div>
    </div>

    <LoadingButton type="submit" class="w-full" loading={$mutation.isPending}>
      Reset Password
    </LoadingButton>
  </form>
</AuthLayout>

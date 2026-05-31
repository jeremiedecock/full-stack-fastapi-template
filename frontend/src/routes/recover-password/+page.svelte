<script lang="ts">
  import { createMutation } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { LoginService } from "@/client"
  import AuthLayout from "@/lib/components/Common/auth-layout.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import { showSuccessToast, showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z.object({ email: z.string().email("Valid email required") })

  let email = $state("")
  let errors = $state<Record<string, string>>({})

  const mutation = createMutation({
    mutationFn: (data: { email: string }) =>
      LoginService.recoverPassword({ email: data.email }),
    onSuccess: () => {
      showSuccessToast("Password recovery email sent successfully")
      email = ""
      errors = {}
    },
    onError: handleError.bind(showErrorToast),
  })

  function validate() {
    const result = schema.safeParse({ email })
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
    $mutation.mutate(data)
  }
</script>

<svelte:head><title>Recover Password - FastAPI Template</title></svelte:head>

<AuthLayout>
  <form onsubmit={handleSubmit} class="flex flex-col gap-6">
    <div class="flex flex-col items-center gap-2 text-center">
      <h1 class="text-2xl font-bold">Forgot your password?</h1>
      <p class="text-sm text-muted-foreground">
        Enter your email and we'll send you a reset link.
      </p>
    </div>

    <div class="grid gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="user@example.com"
          bind:value={email}
        />
        {#if errors.email}<p class="text-xs text-destructive">{errors.email}</p>{/if}
      </div>
    </div>

    <LoadingButton type="submit" class="w-full" loading={$mutation.isPending}>
      Send recovery email
    </LoadingButton>

    <p class="text-center text-sm">
      <a href="/login" class="underline underline-offset-4">Back to login</a>
    </p>
  </form>
</AuthLayout>

<script lang="ts">
  import { createMutation } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { goto } from "$app/navigation"
  import { type Body_login_login_access_token as AccessToken, LoginService } from "@/client"
  import AuthLayout from "@/lib/components/Common/auth-layout.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z.object({
    username: z.string().email("Valid email required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  })

  let username = $state("")
  let password = $state("")
  let errors = $state<Record<string, string>>({})

  const mutation = createMutation({
    mutationFn: async (data: AccessToken) => {
      const response = await LoginService.loginAccessToken({ formData: data })
      localStorage.setItem("access_token", response.access_token)
    },
    onSuccess: () => {
      goto("/")
    },
    onError: handleError.bind(showErrorToast),
  })

  function validate() {
    const result = schema.safeParse({ username, password })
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

<svelte:head><title>Log In - FastAPI Template</title></svelte:head>

<AuthLayout>
  <form onsubmit={handleSubmit} class="flex flex-col gap-6">
    <div class="flex flex-col items-center gap-2 text-center">
      <h1 class="text-2xl font-bold">Login to your account</h1>
    </div>

    <div class="grid gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="email">Email</Label>
        <Input
          id="email"
          data-testid="email-input"
          type="email"
          placeholder="user@example.com"
          bind:value={username}
        />
        {#if errors.username}<p class="text-xs text-destructive">{errors.username}</p>{/if}
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-center">
          <Label for="password">Password</Label>
          <a
            href="/recover-password"
            class="ml-auto text-sm underline-offset-4 hover:underline"
          >
            Forgot your password?
          </a>
        </div>
        <PasswordInput
          id="password"
          data-testid="password-input"
          placeholder="Password"
          bind:value={password}
        />
        {#if errors.password}<p class="text-xs text-destructive">{errors.password}</p>{/if}
      </div>
    </div>

    <LoadingButton type="submit" class="w-full" loading={$mutation.isPending}>
      Sign in
    </LoadingButton>

    <p class="text-center text-sm">
      Don't have an account?
      <a href="/signup" class="underline underline-offset-4">Sign up</a>
    </p>
  </form>
</AuthLayout>

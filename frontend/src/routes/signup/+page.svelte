<script lang="ts">
  import { createMutation } from "@tanstack/svelte-query"
  import { z } from "zod"
  import { goto } from "$app/navigation"
  import { UsersService } from "@/client"
  import AuthLayout from "@/lib/components/Common/auth-layout.svelte"
  import Input from "@/lib/components/ui/input.svelte"
  import Label from "@/lib/components/ui/label.svelte"
  import LoadingButton from "@/lib/components/ui/loading-button.svelte"
  import PasswordInput from "@/lib/components/ui/password-input.svelte"
  import { showErrorToast } from "@/lib/toast"
  import { handleError } from "@/lib/utils"

  const schema = z
    .object({
      email: z.string().email("Valid email required"),
      full_name: z.string().min(1, "Full Name is required"),
      password: z.string().min(8, "Password must be at least 8 characters"),
      confirm_password: z.string().min(1, "Password confirmation is required"),
    })
    .refine((d) => d.password === d.confirm_password, {
      message: "The passwords don't match",
      path: ["confirm_password"],
    })

  type FormData = z.infer<typeof schema>

  let form = $state<FormData>({
    email: "",
    full_name: "",
    password: "",
    confirm_password: "",
  })
  let errors = $state<Partial<Record<keyof FormData, string>>>({})

  const mutation = createMutation({
    mutationFn: (data: Omit<FormData, "confirm_password">) =>
      UsersService.registerUser({ requestBody: data }),
    onSuccess: () => {
      goto("/login")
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
    const { confirm_password: _, ...submitData } = data
    $mutation.mutate(submitData)
  }
</script>

<svelte:head><title>Sign Up - FastAPI Template</title></svelte:head>

<AuthLayout>
  <form onsubmit={handleSubmit} class="flex flex-col gap-6">
    <div class="flex flex-col items-center gap-2 text-center">
      <h1 class="text-2xl font-bold">Create an account</h1>
    </div>

    <div class="grid gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="full-name">Full Name</Label>
        <Input
          id="full-name"
          data-testid="full-name-input"
          placeholder="User"
          bind:value={form.full_name}
        />
        {#if errors.full_name}<p class="text-xs text-destructive">{errors.full_name}</p>{/if}
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="email">Email</Label>
        <Input
          id="email"
          data-testid="email-input"
          type="email"
          placeholder="user@example.com"
          bind:value={form.email}
        />
        {#if errors.email}<p class="text-xs text-destructive">{errors.email}</p>{/if}
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="password">Password</Label>
        <PasswordInput
          id="password"
          data-testid="password-input"
          placeholder="Password"
          bind:value={form.password}
        />
        {#if errors.password}<p class="text-xs text-destructive">{errors.password}</p>{/if}
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="confirm-password">Confirm Password</Label>
        <PasswordInput
          id="confirm-password"
          data-testid="confirm-password-input"
          placeholder="Password"
          bind:value={form.confirm_password}
        />
        {#if errors.confirm_password}<p class="text-xs text-destructive">{errors.confirm_password}</p>{/if}
      </div>
    </div>

    <LoadingButton type="submit" class="w-full" loading={$mutation.isPending}>
      Sign up
    </LoadingButton>

    <p class="text-center text-sm">
      Already have an account?
      <a href="/login" class="underline underline-offset-4">Sign in</a>
    </p>
  </form>
</AuthLayout>

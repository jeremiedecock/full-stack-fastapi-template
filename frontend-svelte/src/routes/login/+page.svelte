<script lang="ts">
	import { z } from "zod"

	import AuthLayout from "$lib/components/common/AuthLayout.svelte"
	import { Input } from "$lib/components/ui/input/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import { PasswordInput } from "$lib/components/ui/password-input/index.js"
	import {
		FormItem,
		FormLabel,
		FormMessage,
	} from "$lib/components/form/index.js"
	import useAuth from "$lib/auth.svelte.js"
	import { createForm } from "$lib/form.svelte.js"

	const formSchema = z.object({
		username: z.email(),
		password: z
			.string()
			.min(1, { message: "Password is required" })
			.min(8, { message: "Password must be at least 8 characters" }),
	})

	const { loginMutation } = useAuth()

	const form = createForm(formSchema, () => ({
		username: "",
		password: "",
	}))

	const onSubmit = form.submit((data) => {
		if (loginMutation.isPending) return
		loginMutation.mutate(data)
	})
</script>

<svelte:head>
	<title>Log In - FastAPI Template</title>
</svelte:head>

<AuthLayout>
	<form onsubmit={onSubmit} class="flex flex-col gap-6">
		<div class="flex flex-col items-center gap-2 text-center">
			<h1 class="text-2xl font-bold">Login to your account</h1>
		</div>

		<div class="grid gap-4">
			<FormItem>
				<FormLabel error={!!form.errors.username}>Email</FormLabel>
				<Input
					data-testid="email-input"
					placeholder="user@example.com"
					type="email"
					bind:value={form.values.username}
					aria-invalid={!!form.errors.username}
					onblur={() => form.blur("username")}
					oninput={() => form.input("username")}
				/>
				<FormMessage class="text-xs" message={form.errors.username} />
			</FormItem>

			<FormItem>
				<div class="flex items-center">
					<FormLabel error={!!form.errors.password}>Password</FormLabel>
					<a
						href="/recover-password"
						class="ml-auto text-sm underline-offset-4 hover:underline"
					>
						Forgot your password?
					</a>
				</div>
				<PasswordInput
					data-testid="password-input"
					placeholder="Password"
					bind:value={form.values.password}
					aria-invalid={!!form.errors.password}
					onblur={() => form.blur("password")}
					oninput={() => form.input("password")}
				/>
				<FormMessage class="text-xs" message={form.errors.password} />
			</FormItem>

			<LoadingButton type="submit" loading={loginMutation.isPending}>
				Log In
			</LoadingButton>
		</div>

		<div class="text-center text-sm">
			Don't have an account yet?{" "}
			<a href="/signup" class="underline underline-offset-4"> Sign up </a>
		</div>
	</form>
</AuthLayout>

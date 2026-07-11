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

	const formSchema = z
		.object({
			email: z.email(),
			full_name: z.string().min(1, { message: "Full Name is required" }),
			password: z
				.string()
				.min(1, { message: "Password is required" })
				.min(8, { message: "Password must be at least 8 characters" }),
			confirm_password: z
				.string()
				.min(1, { message: "Password confirmation is required" }),
		})
		.refine((data) => data.password === data.confirm_password, {
			message: "The passwords don't match",
			path: ["confirm_password"],
		})

	const { signUpMutation } = useAuth()

	const form = createForm(formSchema, () => ({
		email: "",
		full_name: "",
		password: "",
		confirm_password: "",
	}))

	const onSubmit = form.submit((data) => {
		if (signUpMutation.isPending) return

		// exclude confirm_password from submission data
		const { confirm_password: _confirm_password, ...submitData } = data
		signUpMutation.mutate(submitData)
	})
</script>

<svelte:head>
	<title>Sign Up - FastAPI Template</title>
</svelte:head>

<AuthLayout>
	<form onsubmit={onSubmit} class="flex flex-col gap-6">
		<div class="flex flex-col items-center gap-2 text-center">
			<h1 class="text-2xl font-bold">Create an account</h1>
		</div>

		<div class="grid gap-4">
			<FormItem>
				<FormLabel error={!!form.errors.full_name}>Full Name</FormLabel>
				<Input
					data-testid="full-name-input"
					placeholder="User"
					type="text"
					bind:value={form.values.full_name}
					aria-invalid={!!form.errors.full_name}
					onblur={() => form.blur("full_name")}
					oninput={() => form.input("full_name")}
				/>
				<FormMessage message={form.errors.full_name} />
			</FormItem>

			<FormItem>
				<FormLabel error={!!form.errors.email}>Email</FormLabel>
				<Input
					data-testid="email-input"
					placeholder="user@example.com"
					type="email"
					bind:value={form.values.email}
					aria-invalid={!!form.errors.email}
					onblur={() => form.blur("email")}
					oninput={() => form.input("email")}
				/>
				<FormMessage message={form.errors.email} />
			</FormItem>

			<FormItem>
				<FormLabel error={!!form.errors.password}>Password</FormLabel>
				<PasswordInput
					data-testid="password-input"
					placeholder="Password"
					bind:value={form.values.password}
					aria-invalid={!!form.errors.password}
					onblur={() => form.blur("password")}
					oninput={() => form.input("password")}
				/>
				<FormMessage message={form.errors.password} />
			</FormItem>

			<FormItem>
				<FormLabel error={!!form.errors.confirm_password}>
					Confirm Password
				</FormLabel>
				<PasswordInput
					data-testid="confirm-password-input"
					placeholder="Confirm Password"
					bind:value={form.values.confirm_password}
					aria-invalid={!!form.errors.confirm_password}
					onblur={() => form.blur("confirm_password")}
					oninput={() => form.input("confirm_password")}
				/>
				<FormMessage message={form.errors.confirm_password} />
			</FormItem>

			<LoadingButton
				type="submit"
				class="w-full"
				loading={signUpMutation.isPending}
			>
				Sign Up
			</LoadingButton>
		</div>

		<div class="text-center text-sm">
			Already have an account?{" "}
			<a href="/login" class="underline underline-offset-4"> Log in </a>
		</div>
	</form>
</AuthLayout>

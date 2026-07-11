<script lang="ts">
	import { createMutation } from "@tanstack/svelte-query"
	import { z } from "zod"
	import { goto } from "$app/navigation"

	import { LoginService } from "$lib/client"
	import AuthLayout from "$lib/components/common/AuthLayout.svelte"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import { PasswordInput } from "$lib/components/ui/password-input/index.js"
	import {
		FormItem,
		FormLabel,
		FormMessage,
	} from "$lib/components/form/index.js"
	import { handleError } from "$lib/api"
	import { createForm } from "$lib/form.svelte.js"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	let { data }: { data: { token: string } } = $props()

	const formSchema = z
		.object({
			new_password: z
				.string()
				.min(1, { message: "Password is required" })
				.min(8, { message: "Password must be at least 8 characters" }),
			confirm_password: z
				.string()
				.min(1, { message: "Password confirmation is required" }),
		})
		.refine((data) => data.new_password === data.confirm_password, {
			message: "The passwords don't match",
			path: ["confirm_password"],
		})

	const form = createForm(formSchema, () => ({
		new_password: "",
		confirm_password: "",
	}))

	const mutation = createMutation(() => ({
		mutationFn: (body: { new_password: string; token: string }) =>
			LoginService.resetPassword({ body }),
		onSuccess: () => {
			showSuccessToast("Password updated successfully")
			form.reset()
			goto("/login")
		},
		onError: (err: Error) => handleError(err, showErrorToast),
	}))

	const onSubmit = form.submit((values) => {
		mutation.mutate({ new_password: values.new_password, token: data.token })
	})
</script>

<svelte:head>
	<title>Reset Password - FastAPI Template</title>
</svelte:head>

<AuthLayout>
	<form onsubmit={onSubmit} class="flex flex-col gap-6">
		<div class="flex flex-col items-center gap-2 text-center">
			<h1 class="text-2xl font-bold">Reset Password</h1>
		</div>

		<div class="grid gap-4">
			<FormItem>
				<FormLabel error={!!form.errors.new_password}>New Password</FormLabel>
				<PasswordInput
					data-testid="new-password-input"
					placeholder="New Password"
					bind:value={form.values.new_password}
					aria-invalid={!!form.errors.new_password}
					onblur={() => form.blur("new_password")}
					oninput={() => form.input("new_password")}
				/>
				<FormMessage message={form.errors.new_password} />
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

			<LoadingButton type="submit" class="w-full" loading={mutation.isPending}>
				Reset Password
			</LoadingButton>
		</div>

		<div class="text-center text-sm">
			Remember your password?{" "}
			<a href="/login" class="underline underline-offset-4"> Log in </a>
		</div>
	</form>
</AuthLayout>

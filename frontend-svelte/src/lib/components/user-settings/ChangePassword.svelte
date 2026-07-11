<script lang="ts">
	import { createMutation } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { type UpdatePassword, UsersService } from "$lib/client"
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

	const formSchema = z
		.object({
			current_password: z
				.string()
				.min(1, { message: "Password is required" })
				.min(8, { message: "Password must be at least 8 characters" }),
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
		current_password: "",
		new_password: "",
		confirm_password: "",
	}))

	const mutation = createMutation(() => ({
		mutationFn: (data: UpdatePassword) =>
			UsersService.updatePasswordMe({ body: data }),
		onSuccess: () => {
			showSuccessToast("Password updated successfully")
			form.reset()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
	}))

	const onSubmit = form.submit((data) => {
		mutation.mutate(data)
	})
</script>

<div class="max-w-md">
	<h3 class="text-lg font-semibold py-4">Change Password</h3>
	<form onsubmit={onSubmit} class="flex flex-col gap-4">
		<FormItem>
			<FormLabel error={!!form.errors.current_password}>
				Current Password
			</FormLabel>
			<PasswordInput
				data-testid="current-password-input"
				placeholder="••••••••"
				bind:value={form.values.current_password}
				aria-invalid={!!form.errors.current_password}
			/>
			<FormMessage message={form.errors.current_password} />
		</FormItem>

		<FormItem>
			<FormLabel error={!!form.errors.new_password}>New Password</FormLabel>
			<PasswordInput
				data-testid="new-password-input"
				placeholder="••••••••"
				bind:value={form.values.new_password}
				aria-invalid={!!form.errors.new_password}
			/>
			<FormMessage message={form.errors.new_password} />
		</FormItem>

		<FormItem>
			<FormLabel error={!!form.errors.confirm_password}>
				Confirm Password
			</FormLabel>
			<PasswordInput
				data-testid="confirm-password-input"
				placeholder="••••••••"
				bind:value={form.values.confirm_password}
				aria-invalid={!!form.errors.confirm_password}
			/>
			<FormMessage message={form.errors.confirm_password} />
		</FormItem>

		<LoadingButton type="submit" loading={mutation.isPending} class="self-start">
			Update Password
		</LoadingButton>
	</form>
</div>

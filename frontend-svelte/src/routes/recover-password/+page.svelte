<script lang="ts">
	import { createMutation } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { LoginService } from "$lib/client"
	import AuthLayout from "$lib/components/common/AuthLayout.svelte"
	import { Input } from "$lib/components/ui/input/index.js"
	import { LoadingButton } from "$lib/components/ui/loading-button/index.js"
	import {
		FormItem,
		FormLabel,
		FormMessage,
	} from "$lib/components/form/index.js"
	import { handleError } from "$lib/api"
	import { createForm } from "$lib/form.svelte.js"
	import { showErrorToast, showSuccessToast } from "$lib/toast"

	const formSchema = z.object({
		email: z.email(),
	})

	const form = createForm(formSchema, () => ({
		email: "",
	}))

	const recoverPassword = async (data: { email: string }) => {
		await LoginService.recoverPassword({
			path: { email: data.email },
		})
	}

	const mutation = createMutation(() => ({
		mutationFn: recoverPassword,
		onSuccess: () => {
			showSuccessToast("Password recovery email sent successfully")
			form.reset()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
	}))

	const onSubmit = form.submit((data) => {
		if (mutation.isPending) return
		mutation.mutate(data)
	})
</script>

<svelte:head>
	<title>Recover Password - FastAPI Template</title>
</svelte:head>

<AuthLayout>
	<form onsubmit={onSubmit} class="flex flex-col gap-6">
		<div class="flex flex-col items-center gap-2 text-center">
			<h1 class="text-2xl font-bold">Password Recovery</h1>
		</div>

		<div class="grid gap-4">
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

			<LoadingButton type="submit" class="w-full" loading={mutation.isPending}>
				Continue
			</LoadingButton>
		</div>

		<div class="text-center text-sm">
			Remember your password?{" "}
			<a href="/login" class="underline underline-offset-4"> Log in </a>
		</div>
	</form>
</AuthLayout>

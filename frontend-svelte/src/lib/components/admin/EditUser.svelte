<script lang="ts">
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { type UserPublic, UsersService } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import { Checkbox } from "$lib/components/ui/checkbox/index.js"
	import * as Dialog from "$lib/components/ui/dialog/index.js"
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

	const formSchema = z
		.object({
			email: z.email({ message: "Invalid email address" }),
			full_name: z.string().optional(),
			password: z
				.string()
				.min(8, { message: "Password must be at least 8 characters" })
				.optional()
				.or(z.literal("")),
			confirm_password: z.string().optional(),
			is_superuser: z.boolean().optional(),
			is_active: z.boolean().optional(),
		})
		.refine(
			(data) => !data.password || data.password === data.confirm_password,
			{
				message: "The passwords don't match",
				path: ["confirm_password"],
			},
		)

	type FormData = z.infer<typeof formSchema>

	let {
		user,
		open = $bindable(false),
		onSuccess,
	}: {
		user: UserPublic
		open?: boolean
		onSuccess: () => void
	} = $props()

	const queryClient = useQueryClient()

	const form = createForm(formSchema, () => ({
		email: user.email,
		full_name: user.full_name ?? undefined,
		password: "",
		confirm_password: "",
		is_superuser: user.is_superuser,
		is_active: user.is_active,
	}))

	const mutation = createMutation(() => ({
		mutationFn: (data: FormData) =>
			UsersService.updateUser({ path: { user_id: user.id }, body: data }),
		onSuccess: () => {
			showSuccessToast("User updated successfully")
			open = false
			onSuccess()
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["users"] })
		},
	}))

	const onSubmit = form.submit((data) => {
		// exclude confirm_password from submission data and remove password if empty
		const { confirm_password: _, ...submitData } = data
		if (!submitData.password) {
			delete submitData.password
		}
		mutation.mutate(submitData)
	})
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-md">
		<form onsubmit={onSubmit}>
			<Dialog.Header>
				<Dialog.Title>Edit User</Dialog.Title>
				<Dialog.Description>Update the user details below.</Dialog.Description>
			</Dialog.Header>
			<div class="grid gap-4 py-4">
				<FormItem>
					<FormLabel error={!!form.errors.email}>
						Email <span class="text-destructive">*</span>
					</FormLabel>
					<Input
						placeholder="Email"
						type="email"
						required
						bind:value={form.values.email}
						aria-invalid={!!form.errors.email}
						onblur={() => form.blur("email")}
						oninput={() => form.input("email")}
					/>
					<FormMessage message={form.errors.email} />
				</FormItem>

				<FormItem>
					<FormLabel error={!!form.errors.full_name}>Full Name</FormLabel>
					<Input
						placeholder="Full name"
						type="text"
						bind:value={form.values.full_name}
						aria-invalid={!!form.errors.full_name}
						onblur={() => form.blur("full_name")}
						oninput={() => form.input("full_name")}
					/>
					<FormMessage message={form.errors.full_name} />
				</FormItem>

				<FormItem>
					<FormLabel error={!!form.errors.password}>Set Password</FormLabel>
					<Input
						placeholder="Password"
						type="password"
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
					<Input
						placeholder="Password"
						type="password"
						bind:value={form.values.confirm_password}
						aria-invalid={!!form.errors.confirm_password}
						onblur={() => form.blur("confirm_password")}
						oninput={() => form.input("confirm_password")}
					/>
					<FormMessage message={form.errors.confirm_password} />
				</FormItem>

				<FormItem class="flex items-center gap-3 space-y-0">
					<Checkbox bind:checked={form.values.is_superuser} />
					<FormLabel class="font-normal">Is superuser?</FormLabel>
				</FormItem>

				<FormItem class="flex items-center gap-3 space-y-0">
					<Checkbox bind:checked={form.values.is_active} />
					<FormLabel class="font-normal">Is active?</FormLabel>
				</FormItem>
			</div>

			<Dialog.Footer>
				<Dialog.Close>
					{#snippet child({ props })}
						<Button variant="outline" disabled={mutation.isPending} {...props}>
							Cancel
						</Button>
					{/snippet}
				</Dialog.Close>
				<LoadingButton type="submit" loading={mutation.isPending}>
					Save
				</LoadingButton>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

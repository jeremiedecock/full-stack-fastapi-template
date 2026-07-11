<script lang="ts">
	import PlusIcon from "@lucide/svelte/icons/plus"
	import { createMutation, useQueryClient } from "@tanstack/svelte-query"
	import { z } from "zod"

	import { type UserCreate, UsersService } from "$lib/client"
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
				.min(1, { message: "Password is required" })
				.min(8, { message: "Password must be at least 8 characters" }),
			confirm_password: z
				.string()
				.min(1, { message: "Please confirm your password" }),
			is_superuser: z.boolean(),
			is_active: z.boolean(),
		})
		.refine((data) => data.password === data.confirm_password, {
			message: "The passwords don't match",
			path: ["confirm_password"],
		})

	let isOpen = $state(false)
	const queryClient = useQueryClient()

	const form = createForm(formSchema, () => ({
		email: "",
		full_name: "",
		password: "",
		confirm_password: "",
		is_superuser: false,
		is_active: false,
	}))

	const mutation = createMutation(() => ({
		mutationFn: (data: UserCreate) => UsersService.createUser({ body: data }),
		onSuccess: () => {
			showSuccessToast("User created successfully")
			form.reset()
			isOpen = false
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["users"] })
		},
	}))

	const onSubmit = form.submit((data) => {
		mutation.mutate(data)
	})
</script>

<Dialog.Root bind:open={isOpen}>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button class="my-4" {...props}>
				<PlusIcon class="mr-2" />
				Add User
			</Button>
		{/snippet}
	</Dialog.Trigger>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Add User</Dialog.Title>
			<Dialog.Description>
				Fill in the form below to add a new user to the system.
			</Dialog.Description>
		</Dialog.Header>
		<form onsubmit={onSubmit}>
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
					<FormLabel error={!!form.errors.password}>
						Set Password <span class="text-destructive">*</span>
					</FormLabel>
					<Input
						placeholder="Password"
						type="password"
						required
						bind:value={form.values.password}
						aria-invalid={!!form.errors.password}
						onblur={() => form.blur("password")}
						oninput={() => form.input("password")}
					/>
					<FormMessage message={form.errors.password} />
				</FormItem>

				<FormItem>
					<FormLabel error={!!form.errors.confirm_password}>
						Confirm Password <span class="text-destructive">*</span>
					</FormLabel>
					<Input
						placeholder="Password"
						type="password"
						required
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

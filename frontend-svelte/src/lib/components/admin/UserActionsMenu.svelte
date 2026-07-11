<script lang="ts">
	import EllipsisVerticalIcon from "@lucide/svelte/icons/ellipsis-vertical"
	import PencilIcon from "@lucide/svelte/icons/pencil"
	import Trash2Icon from "@lucide/svelte/icons/trash-2"

	import type { UserPublic } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js"
	import DeleteUser from "./DeleteUser.svelte"
	import EditUser from "./EditUser.svelte"

	let {
		user,
		isCurrentUser = false,
	}: { user: UserPublic; isCurrentUser?: boolean } = $props()

	let menuOpen = $state(false)
	let editOpen = $state(false)
	let deleteOpen = $state(false)
</script>

{#if !isCurrentUser}
	<DropdownMenu.Root bind:open={menuOpen}>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button variant="ghost" size="icon" {...props}>
					<EllipsisVerticalIcon />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end">
			<DropdownMenu.Item onclick={() => (editOpen = true)}>
				<PencilIcon />
				Edit User
			</DropdownMenu.Item>
			<DropdownMenu.Item
				variant="destructive"
				onclick={() => (deleteOpen = true)}
			>
				<Trash2Icon />
				Delete User
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	{#if editOpen}
		<EditUser {user} bind:open={editOpen} onSuccess={() => (menuOpen = false)} />
	{/if}
	{#if deleteOpen}
		<DeleteUser
			id={user.id}
			bind:open={deleteOpen}
			onSuccess={() => (menuOpen = false)}
		/>
	{/if}
{/if}

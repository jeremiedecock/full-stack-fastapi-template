<script lang="ts">
	import EllipsisVerticalIcon from "@lucide/svelte/icons/ellipsis-vertical"
	import PencilIcon from "@lucide/svelte/icons/pencil"
	import Trash2Icon from "@lucide/svelte/icons/trash-2"

	import type { ItemPublic } from "$lib/client"
	import { Button } from "$lib/components/ui/button/index.js"
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js"
	import DeleteItem from "./DeleteItem.svelte"
	import EditItem from "./EditItem.svelte"

	let { item }: { item: ItemPublic } = $props()

	let menuOpen = $state(false)
	let editOpen = $state(false)
	let deleteOpen = $state(false)
</script>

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
			Edit Item
		</DropdownMenu.Item>
		<DropdownMenu.Item variant="destructive" onclick={() => (deleteOpen = true)}>
			<Trash2Icon />
			Delete Item
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

{#if editOpen}
	<EditItem {item} bind:open={editOpen} onSuccess={() => (menuOpen = false)} />
{/if}
{#if deleteOpen}
	<DeleteItem
		id={item.id}
		bind:open={deleteOpen}
		onSuccess={() => (menuOpen = false)}
	/>
{/if}

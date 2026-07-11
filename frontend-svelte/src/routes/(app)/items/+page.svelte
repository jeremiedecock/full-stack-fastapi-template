<script lang="ts">
	import SearchIcon from "@lucide/svelte/icons/search"
	import { createQuery } from "@tanstack/svelte-query"

	import { ItemsService } from "$lib/client"
	import DataTable from "$lib/components/common/DataTable.svelte"
	import AddItem from "$lib/components/items/AddItem.svelte"
	import CopyId from "$lib/components/items/CopyId.svelte"
	import ItemActionsMenu from "$lib/components/items/ItemActionsMenu.svelte"
	import PendingItems from "$lib/components/pending/PendingItems.svelte"
	import * as Table from "$lib/components/ui/table/index.js"
	import { cn } from "$lib/utils.js"

	const itemsQuery = createQuery(() => ({
		queryKey: ["items"],
		queryFn: async () =>
			(await ItemsService.readItems({ query: { skip: 0, limit: 100 } })).data!,
	}))
</script>

<svelte:head>
	<title>Items - FastAPI Template</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Items</h1>
			<p class="text-muted-foreground">Create and manage your items</p>
		</div>
		<AddItem />
	</div>

	{#if itemsQuery.isPending}
		<PendingItems />
	{:else if itemsQuery.data}
		{#if itemsQuery.data.data.length === 0}
			<div class="flex flex-col items-center justify-center text-center py-12">
				<div class="rounded-full bg-muted p-4 mb-4">
					<SearchIcon class="h-8 w-8 text-muted-foreground" />
				</div>
				<h3 class="text-lg font-semibold">You don't have any items yet</h3>
				<p class="text-muted-foreground">Add a new item to get started</p>
			</div>
		{:else}
			<DataTable data={itemsQuery.data.data} columnsCount={4}>
				{#snippet header()}
					<Table.Head>ID</Table.Head>
					<Table.Head>Title</Table.Head>
					<Table.Head>Description</Table.Head>
					<Table.Head><span class="sr-only">Actions</span></Table.Head>
				{/snippet}
				{#snippet row(item)}
					<Table.Cell>
						<CopyId id={item.id} />
					</Table.Cell>
					<Table.Cell>
						<span class="font-medium">{item.title}</span>
					</Table.Cell>
					<Table.Cell>
						<span
							class={cn(
								"max-w-xs truncate block text-muted-foreground",
								!item.description && "italic",
							)}
						>
							{item.description || "No description"}
						</span>
					</Table.Cell>
					<Table.Cell>
						<div class="flex justify-end">
							<ItemActionsMenu {item} />
						</div>
					</Table.Cell>
				{/snippet}
			</DataTable>
		{/if}
	{/if}
</div>

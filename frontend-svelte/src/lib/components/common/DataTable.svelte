<script lang="ts" generics="T">
	import type { Snippet } from "svelte"
	import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left"
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right"
	import ChevronsLeftIcon from "@lucide/svelte/icons/chevrons-left"
	import ChevronsRightIcon from "@lucide/svelte/icons/chevrons-right"

	import { Button } from "$lib/components/ui/button/index.js"
	import * as Select from "$lib/components/ui/select/index.js"
	import * as Table from "$lib/components/ui/table/index.js"

	let {
		data,
		columnsCount,
		header,
		row,
	}: {
		data: T[]
		columnsCount: number
		header: Snippet
		row: Snippet<[T]>
	} = $props()

	let pageIndex = $state(0)
	let pageSize = $state(10)

	const pageCount = $derived(Math.max(1, Math.ceil(data.length / pageSize)))
	const pageRows = $derived(
		data.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
	)

	// Keep the page index valid when data shrinks (e.g. after a delete).
	$effect(() => {
		if (pageIndex > pageCount - 1) pageIndex = pageCount - 1
	})

	const canPreviousPage = $derived(pageIndex > 0)
	const canNextPage = $derived(pageIndex < pageCount - 1)

	const pageSizeStr = {
		get value() {
			return String(pageSize)
		},
		set value(v: string) {
			pageSize = Number(v)
			pageIndex = 0
		},
	}
</script>

<div class="flex flex-col gap-4">
	<Table.Root>
		<Table.Header>
			<Table.Row class="hover:bg-transparent">
				{@render header()}
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#if pageRows.length}
				{#each pageRows as item}
					<Table.Row>
						{@render row(item)}
					</Table.Row>
				{/each}
			{:else}
				<Table.Row class="hover:bg-transparent">
					<Table.Cell
						colspan={columnsCount}
						class="h-32 text-center text-muted-foreground"
					>
						No results found.
					</Table.Cell>
				</Table.Row>
			{/if}
		</Table.Body>
	</Table.Root>

	{#if pageCount > 1}
		<div
			class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-t bg-muted/20"
		>
			<div class="flex flex-col sm:flex-row sm:items-center gap-4">
				<div class="text-sm text-muted-foreground">
					Showing {pageIndex * pageSize + 1} to {Math.min(
						(pageIndex + 1) * pageSize,
						data.length,
					)} of <span class="font-medium text-foreground">{data.length}</span> entries
				</div>
				<div class="flex items-center gap-x-2">
					<p class="text-sm text-muted-foreground">Rows per page</p>
					<Select.Root type="single" bind:value={pageSizeStr.value}>
						<Select.Trigger class="h-8 w-[70px]">
							{pageSize}
						</Select.Trigger>
						<Select.Content side="top">
							{#each [5, 10, 25, 50] as size (size)}
								<Select.Item value={String(size)} label={String(size)} />
							{/each}
						</Select.Content>
					</Select.Root>
				</div>
			</div>

			<div class="flex items-center gap-x-6">
				<div class="flex items-center gap-x-1 text-sm text-muted-foreground">
					<span>Page</span>
					<span class="font-medium text-foreground">{pageIndex + 1}</span>
					<span>of</span>
					<span class="font-medium text-foreground">{pageCount}</span>
				</div>

				<div class="flex items-center gap-x-1">
					<Button
						variant="outline"
						size="sm"
						class="h-8 w-8 p-0"
						onclick={() => (pageIndex = 0)}
						disabled={!canPreviousPage}
					>
						<span class="sr-only">Go to first page</span>
						<ChevronsLeftIcon class="h-4 w-4" />
					</Button>
					<Button
						variant="outline"
						size="sm"
						class="h-8 w-8 p-0"
						onclick={() => (pageIndex -= 1)}
						disabled={!canPreviousPage}
					>
						<span class="sr-only">Go to previous page</span>
						<ChevronLeftIcon class="h-4 w-4" />
					</Button>
					<Button
						variant="outline"
						size="sm"
						class="h-8 w-8 p-0"
						onclick={() => (pageIndex += 1)}
						disabled={!canNextPage}
					>
						<span class="sr-only">Go to next page</span>
						<ChevronRightIcon class="h-4 w-4" />
					</Button>
					<Button
						variant="outline"
						size="sm"
						class="h-8 w-8 p-0"
						onclick={() => (pageIndex = pageCount - 1)}
						disabled={!canNextPage}
					>
						<span class="sr-only">Go to last page</span>
						<ChevronsRightIcon class="h-4 w-4" />
					</Button>
				</div>
			</div>
		</div>
	{/if}
</div>

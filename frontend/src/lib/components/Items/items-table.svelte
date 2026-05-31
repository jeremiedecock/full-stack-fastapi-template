<script lang="ts">
  import { Check, Copy, Search } from "lucide-svelte"
  import { createQuery } from "@tanstack/svelte-query"
  import { ItemsService, type ItemPublic } from "@/client"
  import DataTable from "@/lib/components/Common/data-table.svelte"
  import PendingItems from "@/lib/components/Pending/pending-items.svelte"
  import ItemActionsMenu from "./item-actions-menu.svelte"
  import { cn } from "@/lib/utils"

  const itemsQuery = createQuery({
    queryKey: ["items"],
    queryFn: () => ItemsService.readItems({ skip: 0, limit: 100 }),
  })

  let currentPage = $state(0)
  const pageSize = 10

  const paginatedItems = $derived(
    ($itemsQuery.data?.data ?? []).slice(
      currentPage * pageSize,
      (currentPage + 1) * pageSize,
    ),
  )

  // copy to clipboard state
  let copiedId = $state<string | null>(null)
  async function copyId(id: string) {
    await navigator.clipboard.writeText(id)
    copiedId = id
    setTimeout(() => (copiedId = null), 2000)
  }
</script>

{#if $itemsQuery.isPending}
  <PendingItems />
{:else if $itemsQuery.data}
  {#if $itemsQuery.data.data.length === 0}
    <div class="flex flex-col items-center justify-center text-center py-12">
      <div class="rounded-full bg-muted p-4 mb-4">
        <Search class="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 class="text-lg font-semibold">You don't have any items yet</h3>
      <p class="text-muted-foreground">Add a new item to get started</p>
    </div>
  {:else}
    <DataTable
      totalCount={$itemsQuery.data.data.length}
      {pageSize}
      bind:currentPage
    >
      {#snippet head()}
        <tr class="border-b hover:bg-transparent">
          <th class="h-10 px-4 text-left font-medium text-muted-foreground">ID</th>
          <th class="h-10 px-4 text-left font-medium text-muted-foreground">Title</th>
          <th class="h-10 px-4 text-left font-medium text-muted-foreground">Description</th>
          <th class="h-10 px-4"><span class="sr-only">Actions</span></th>
        </tr>
      {/snippet}
      {#snippet rows()}
        {#each paginatedItems as item}
          <tr class="border-b hover:bg-muted/50">
            <td class="p-4">
              <div class="flex items-center gap-1.5 group">
                <span class="font-mono text-xs text-muted-foreground">{item.id}</span>
                <button
                  type="button"
                  onclick={() => copyId(item.id)}
                  class="size-6 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center rounded hover:bg-accent"
                >
                  {#if copiedId === item.id}
                    <Check class="size-3 text-green-500" />
                  {:else}
                    <Copy class="size-3" />
                  {/if}
                </button>
              </div>
            </td>
            <td class="p-4">
              <span class="font-medium">{item.title}</span>
            </td>
            <td class="p-4">
              <span
                class={cn(
                  "max-w-xs truncate block text-muted-foreground",
                  !item.description && "italic",
                )}
              >
                {item.description || "No description"}
              </span>
            </td>
            <td class="p-4">
              <div class="flex justify-end">
                <ItemActionsMenu {item} />
              </div>
            </td>
          </tr>
        {/each}
      {/snippet}
    </DataTable>
  {/if}
{/if}

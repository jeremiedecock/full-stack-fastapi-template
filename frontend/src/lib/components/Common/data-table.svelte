<script lang="ts">
  import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
  } from "lucide-svelte"
  import Button from "@/lib/components/ui/button.svelte"
  import type { Snippet } from "svelte"

  type Props = {
    totalCount: number
    pageSize?: number
    currentPage?: number
    onPageChange?: (page: number) => void
    head?: Snippet
    rows?: Snippet
  }

  let {
    totalCount,
    pageSize = 10,
    currentPage = $bindable(0),
    onPageChange,
    head,
    rows,
  }: Props = $props()

  const pageCount = $derived(Math.ceil(totalCount / pageSize))

  function goTo(page: number) {
    currentPage = page
    onPageChange?.(page)
  }
</script>

<div class="flex flex-col gap-4">
  <div class="rounded-md border">
    <table class="w-full caption-bottom text-sm">
      {#if head}
        <thead class="[&_tr]:border-b">
          {@render head()}
        </thead>
      {/if}
      <tbody class="[&_tr:last-child]:border-0">
        {#if rows}
          {@render rows()}
        {/if}
      </tbody>
    </table>
  </div>

  {#if pageCount > 1}
    <div class="flex items-center justify-between px-2">
      <div class="text-sm text-muted-foreground">
        Page {currentPage + 1} of {pageCount}
      </div>
      <div class="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          onclick={() => goTo(0)}
          disabled={currentPage === 0}
        >
          <ChevronsLeft class="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onclick={() => goTo(Math.max(0, currentPage - 1))}
          disabled={currentPage === 0}
        >
          <ChevronLeft class="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onclick={() => goTo(Math.min(pageCount - 1, currentPage + 1))}
          disabled={currentPage === pageCount - 1}
        >
          <ChevronRight class="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onclick={() => goTo(pageCount - 1)}
          disabled={currentPage === pageCount - 1}
        >
          <ChevronsRight class="size-4" />
        </Button>
      </div>
    </div>
  {/if}
</div>


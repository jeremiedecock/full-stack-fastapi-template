<script lang="ts">
  import { EllipsisVertical } from "lucide-svelte"
  import type { ItemPublic } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import EditItem from "./edit-item.svelte"
  import DeleteItem from "./delete-item.svelte"

  type Props = { item: ItemPublic }
  let { item }: Props = $props()

  let open = $state(false)
</script>

<div class="relative">
  <Button
    variant="ghost"
    size="icon"
    onclick={() => (open = !open)}
    aria-label="Actions"
  >
    <EllipsisVertical class="size-4" />
  </Button>

  {#if open}
    <div
      class="fixed inset-0 z-40"
      role="button"
      tabindex="-1"
      onclick={() => (open = false)}
      onkeydown={() => {}}
    ></div>
    <div
      class="absolute right-0 z-50 mt-1 w-40 rounded-md border bg-popover p-1 shadow-md"
    >
      <EditItem {item} onSuccess={() => (open = false)} />
      <DeleteItem id={item.id} onSuccess={() => (open = false)} />
    </div>
  {/if}
</div>

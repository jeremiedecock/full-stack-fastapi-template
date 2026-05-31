<script lang="ts">
  import AddItem from "@/lib/components/Items/add-item.svelte"
  import ItemsTable from "@/lib/components/Items/items-table.svelte"
</script>

<svelte:head><title>Items - FastAPI Template</title></svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Items</h1>
      <p class="text-muted-foreground">Create and manage your items</p>
    </div>
    <AddItem />
  </div>
  <ItemsTable />
</div>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query"
import { Search } from "lucide-vue-next"
import { watchEffect } from "vue"

import { ItemsService } from "@/client"
import DataTable from "@/components/Common/DataTable.vue"
import AddItem from "@/components/Items/AddItem.vue"
import { columns } from "@/components/Items/columns"
import PendingItems from "@/components/Pending/PendingItems.vue"

const {
  data: items,
  isPending,
  error,
} = useQuery({
  queryKey: ["items"],
  queryFn: () => ItemsService.readItems({ skip: 0, limit: 100 }),
})

// Mirror the React version: a query error escalates to the root error page
// (useSuspenseQuery + root errorComponent).
watchEffect(() => {
  if (error.value) {
    throw error.value
  }
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Items</h1>
        <p class="text-muted-foreground">Create and manage your items</p>
      </div>
      <AddItem />
    </div>

    <PendingItems v-if="isPending || !items" />
    <div
      v-else-if="items.data.length === 0"
      class="flex flex-col items-center justify-center text-center py-12"
    >
      <div class="rounded-full bg-muted p-4 mb-4">
        <Search class="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 class="text-lg font-semibold">You don't have any items yet</h3>
      <p class="text-muted-foreground">Add a new item to get started</p>
    </div>
    <DataTable v-else :columns="columns" :data="items.data" />
  </div>
</template>

<script setup lang="ts">
import { EllipsisVertical } from "lucide-vue-next"
import { ref } from "vue"

import type { ItemPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteItem from "./DeleteItem.vue"
import EditItem from "./EditItem.vue"

defineProps<{
  item: ItemPublic
}>()

const open = ref(false)
</script>

<template>
  <DropdownMenu v-model:open="open">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon">
        <EllipsisVertical />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <EditItem :item="item" @success="open = false" />
      <DeleteItem :id="item.id" @success="open = false" />
    </DropdownMenuContent>
  </DropdownMenu>
</template>

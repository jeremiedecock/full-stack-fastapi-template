<script setup lang="ts">
import { PanelLeftIcon } from "lucide-vue-next"
import type { HTMLAttributes } from "vue"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSidebar } from "./utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()

const { toggleSidebar, open } = useSidebar()
</script>

<template>
  <Button
    data-sidebar="trigger"
    data-slot="sidebar-trigger"
    variant="ghost"
    size="icon"
    :class="cn('size-7', props.class)"
    @click="toggleSidebar()"
  >
    <PanelLeftIcon />
    <span class="sr-only">{{ open ? "Collapse Sidebar" : "Open Sidebar" }}</span>
  </Button>
</template>

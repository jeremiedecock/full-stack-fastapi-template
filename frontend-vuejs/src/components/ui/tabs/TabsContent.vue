<script setup lang="ts">
import { TabsContent, type TabsContentProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"

const props = defineProps<
  TabsContentProps & { class?: HTMLAttributes["class"] }
>()
</script>

<template>
  <TabsContent
    data-slot="tabs-content"
    :value="value"
    :class="cn('flex-1 outline-none', props.class)"
  >
    <slot />
  </TabsContent>
</template>

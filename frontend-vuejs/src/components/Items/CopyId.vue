<script setup lang="ts">
import { Check, Copy } from "lucide-vue-next"
import { computed } from "vue"
import { Button } from "@/components/ui/button"
import { useCopyToClipboard } from "@/composables/useCopyToClipboard"

const props = defineProps<{
  id: string
}>()

const [copiedText, copy] = useCopyToClipboard()
const isCopied = computed(() => copiedText.value === props.id)
</script>

<template>
  <div class="flex items-center gap-1.5 group">
    <span class="font-mono text-xs text-muted-foreground">{{ id }}</span>
    <Button
      variant="ghost"
      size="icon"
      class="size-6 opacity-0 group-hover:opacity-100 transition-opacity"
      @click="copy(id)"
    >
      <Check v-if="isCopied" class="size-3 text-green-500" />
      <Copy v-else class="size-3" />
      <span class="sr-only">Copy ID</span>
    </Button>
  </div>
</template>

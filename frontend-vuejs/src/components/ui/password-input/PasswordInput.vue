<script setup lang="ts">
import { Eye, EyeOff } from "lucide-vue-next"
import { type HTMLAttributes, ref } from "vue"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<{
  class?: HTMLAttributes["class"]
  error?: string
}>()

const modelValue = defineModel<string | undefined>()
const showPassword = ref(false)
</script>

<template>
  <div class="relative">
    <input
      :type="showPassword ? 'text' : 'password'"
      data-slot="input"
      :class="
        cn(
          'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 pr-10 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          props.class,
        )
      "
      :aria-invalid="error ? true : undefined"
      v-bind="$attrs"
      v-model="modelValue"
    />
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      class="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
      :aria-label="showPassword ? 'Hide password' : 'Show password'"
      @click="showPassword = !showPassword"
    >
      <EyeOff v-if="showPassword" class="h-4 w-4 text-muted-foreground" />
      <Eye v-else class="h-4 w-4 text-muted-foreground" />
    </Button>
  </div>
</template>

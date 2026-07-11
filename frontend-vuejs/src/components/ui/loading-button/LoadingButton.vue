<script setup lang="ts">
import { Loader2 } from "lucide-vue-next"
import { Primitive, type PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"
import { buttonVariants, type LoadingButtonVariants } from "."

interface Props extends PrimitiveProps {
  variant?: LoadingButtonVariants["variant"]
  size?: LoadingButtonVariants["size"]
  class?: HTMLAttributes["class"]
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: "button",
  loading: false,
})
</script>

<template>
  <Primitive
    :as="as"
    :as-child="asChild"
    :class="cn(buttonVariants({ variant, size }), props.class)"
    :disabled="loading || disabled"
  >
    <Loader2 v-if="loading" class="mr-2 h-5 w-5 animate-spin" />
    <slot />
  </Primitive>
</template>

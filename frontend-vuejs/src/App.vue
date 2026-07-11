<script setup lang="ts">
import { onErrorCaptured, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import ErrorComponent from "@/components/Common/ErrorComponent.vue"
import { Toaster } from "@/components/ui/sonner"

// Equivalent of the root route's errorComponent in the React version: any
// uncaught rendering/navigation error swaps the page for ErrorComponent.
const hasError = ref(false)

onErrorCaptured(() => {
  hasError.value = true
  return false
})

const router = useRouter()
router.onError(() => {
  hasError.value = true
})

const route = useRoute()
watch(
  () => route.fullPath,
  () => {
    hasError.value = false
  },
)
</script>

<template>
  <ErrorComponent v-if="hasError" />
  <RouterView v-else />
  <Toaster rich-colors close-button />
</template>

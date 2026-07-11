<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue"
import { useTheme } from "@/composables/useTheme"
import { cn } from "@/lib/utils"

const icon = "/assets/images/fastapi-icon.svg"
const iconLight = "/assets/images/fastapi-icon-light.svg"
const logo = "/assets/images/fastapi-logo.svg"
const logoLight = "/assets/images/fastapi-logo-light.svg"

const props = withDefaults(
  defineProps<{
    variant?: "full" | "icon" | "responsive"
    class?: HTMLAttributes["class"]
    asLink?: boolean
  }>(),
  {
    variant: "full",
    asLink: true,
  },
)

const { resolvedTheme } = useTheme()
const isDark = computed(() => resolvedTheme.value === "dark")

const fullLogo = computed(() => (isDark.value ? logoLight : logo))
const iconLogo = computed(() => (isDark.value ? iconLight : icon))
</script>

<template>
  <RouterLink v-if="asLink" to="/">
    <template v-if="variant === 'responsive'">
      <img
        :src="fullLogo"
        alt="FastAPI"
        :class="
          cn('h-6 w-auto group-data-[collapsible=icon]:hidden', props.class)
        "
      />
      <img
        :src="iconLogo"
        alt="FastAPI"
        :class="
          cn('size-5 hidden group-data-[collapsible=icon]:block', props.class)
        "
      />
    </template>
    <img
      v-else
      :src="variant === 'full' ? fullLogo : iconLogo"
      alt="FastAPI"
      :class="cn(variant === 'full' ? 'h-6 w-auto' : 'size-5', props.class)"
    />
  </RouterLink>
  <template v-else>
    <template v-if="variant === 'responsive'">
      <img
        :src="fullLogo"
        alt="FastAPI"
        :class="
          cn('h-6 w-auto group-data-[collapsible=icon]:hidden', props.class)
        "
      />
      <img
        :src="iconLogo"
        alt="FastAPI"
        :class="
          cn('size-5 hidden group-data-[collapsible=icon]:block', props.class)
        "
      />
    </template>
    <img
      v-else
      :src="variant === 'full' ? fullLogo : iconLogo"
      alt="FastAPI"
      :class="cn(variant === 'full' ? 'h-6 w-auto' : 'size-5', props.class)"
    />
  </template>
</template>

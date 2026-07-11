<script setup lang="ts">
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-vue-next"
import { h } from "vue"
import { Toaster as Sonner, type ToasterProps } from "vue-sonner"
import "vue-sonner/style.css"
import { useTheme } from "@/composables/useTheme"

const props = defineProps<ToasterProps>()

const { theme } = useTheme()
</script>

<template>
  <Sonner
    v-bind="props"
    :theme="(theme as ToasterProps['theme'])"
    class="toaster group"
    :icons="{
      success: h(CircleCheckIcon, { class: 'size-4' }),
      info: h(InfoIcon, { class: 'size-4' }),
      warning: h(TriangleAlertIcon, { class: 'size-4' }),
      error: h(OctagonXIcon, { class: 'size-4' }),
      loading: h(Loader2Icon, { class: 'size-4 animate-spin' }),
    }"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
  />
</template>

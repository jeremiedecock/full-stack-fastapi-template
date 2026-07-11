<script setup lang="ts">
import {
  computed,
  type HTMLAttributes,
  onMounted,
  onUnmounted,
  ref,
} from "vue"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useIsMobile } from "@/composables/useMobile"
import { cn } from "@/lib/utils"
import {
  provideSidebarContext,
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
  SIDEBAR_KEYBOARD_SHORTCUT,
  SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_ICON,
} from "./utils"

const props = withDefaults(
  defineProps<{
    defaultOpen?: boolean
    open?: boolean
    class?: HTMLAttributes["class"]
  }>(),
  {
    defaultOpen: true,
    open: undefined,
  },
)

const emit = defineEmits<{
  "update:open": [open: boolean]
}>()

const isMobile = useIsMobile()
const openMobile = ref(false)

const getInitialOpen = () => {
  if (typeof document === "undefined") return props.defaultOpen

  const cookie = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${SIDEBAR_COOKIE_NAME}=`))

  if (!cookie) return props.defaultOpen

  return cookie.split("=")[1] === "true"
}

// This is the internal state of the sidebar.
// We use the open prop and update:open for control from outside the component.
const _open = ref(getInitialOpen())
const open = computed(() => props.open ?? _open.value)
const setOpen = (value: boolean) => {
  if (props.open !== undefined) {
    emit("update:open", value)
  } else {
    _open.value = value
  }

  // This sets the cookie to keep the sidebar state.
  document.cookie = `${SIDEBAR_COOKIE_NAME}=${value}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
}

const setOpenMobile = (value: boolean) => {
  openMobile.value = value
}

// Helper to toggle the sidebar.
const toggleSidebar = () => {
  return isMobile.value
    ? setOpenMobile(!openMobile.value)
    : setOpen(!open.value)
}

// Adds a keyboard shortcut to toggle the sidebar.
const handleKeyDown = (event: KeyboardEvent) => {
  if (
    event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
    (event.metaKey || event.ctrlKey)
  ) {
    event.preventDefault()
    toggleSidebar()
  }
}

onMounted(() => window.addEventListener("keydown", handleKeyDown))
onUnmounted(() => window.removeEventListener("keydown", handleKeyDown))

// We add a state so that we can do data-state="expanded" or "collapsed".
// This makes it easier to style the sidebar with Tailwind classes.
const state = computed(() => (open.value ? "expanded" : "collapsed"))

provideSidebarContext({
  state,
  open,
  setOpen,
  isMobile,
  openMobile,
  setOpenMobile,
  toggleSidebar,
})
</script>

<template>
  <TooltipProvider :delay-duration="0">
    <div
      data-slot="sidebar-wrapper"
      :style="{
        '--sidebar-width': SIDEBAR_WIDTH,
        '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
      }"
      :class="
        cn(
          'group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full',
          props.class,
        )
      "
    >
      <slot />
    </div>
  </TooltipProvider>
</template>

<script setup lang="ts">
import { Monitor, Moon, Sun } from "lucide-vue-next"
import { computed } from "vue"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { type Theme, useTheme } from "@/composables/useTheme"

const ICON_MAP: Record<Theme, typeof Sun> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
}

const { isMobile } = useSidebar()
const { setTheme, theme } = useTheme()
const Icon = computed(() => ICON_MAP[theme.value])
</script>

<template>
  <SidebarMenuItem>
    <DropdownMenu :modal="false">
      <DropdownMenuTrigger as-child>
        <SidebarMenuButton tooltip="Appearance" data-testid="theme-button">
          <component :is="Icon" class="size-4 text-muted-foreground" />
          <span>Appearance</span>
          <span class="sr-only">Toggle theme</span>
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        :side="isMobile ? 'top' : 'right'"
        align="end"
        class="w-(--reka-dropdown-menu-trigger-width) min-w-56"
      >
        <DropdownMenuItem data-testid="light-mode" @click="setTheme('light')">
          <Sun class="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem data-testid="dark-mode" @click="setTheme('dark')">
          <Moon class="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem @click="setTheme('system')">
          <Monitor class="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </SidebarMenuItem>
</template>

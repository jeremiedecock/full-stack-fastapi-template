<script setup lang="ts">
import { ChevronsUpDown, LogOut, Settings } from "lucide-vue-next"

import type { UserPublic } from "@/client"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import useAuth from "@/composables/useAuth"
import UserInfo from "./UserInfo.vue"

defineProps<{
  user: UserPublic | null | undefined
}>()

const { logout } = useAuth()
const { isMobile, setOpenMobile } = useSidebar()

const handleMenuClick = () => {
  if (isMobile.value) {
    setOpenMobile(false)
  }
}
const handleLogout = async () => {
  logout()
}
</script>

<template>
  <SidebarMenu v-if="user">
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            data-testid="user-menu"
          >
            <UserInfo
              :full-name="user?.full_name ?? undefined"
              :email="user?.email"
            />
            <ChevronsUpDown class="ml-auto size-4 text-muted-foreground" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          :side="isMobile ? 'bottom' : 'right'"
          align="end"
          :side-offset="4"
        >
          <DropdownMenuLabel class="p-0 font-normal">
            <UserInfo
              :full-name="user?.full_name ?? undefined"
              :email="user?.email"
            />
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <RouterLink to="/settings" @click="handleMenuClick">
            <DropdownMenuItem>
              <Settings />
              User Settings
            </DropdownMenuItem>
          </RouterLink>
          <DropdownMenuItem @click="handleLogout">
            <LogOut />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

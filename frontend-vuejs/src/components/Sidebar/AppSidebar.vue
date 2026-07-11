<script setup lang="ts">
import { Briefcase, Home, Users } from "lucide-vue-next"
import { computed } from "vue"

import Logo from "@/components/Common/Logo.vue"
import SidebarAppearance from "@/components/Common/SidebarAppearance.vue"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import useAuth from "@/composables/useAuth"
import type { Item } from "./types"
import Main from "./Main.vue"
import User from "./User.vue"

const baseItems: Item[] = [
  { icon: Home, title: "Dashboard", path: "/" },
  { icon: Briefcase, title: "Items", path: "/items" },
]

const { user: currentUser } = useAuth()

const items = computed(() =>
  currentUser.value?.is_superuser
    ? [...baseItems, { icon: Users, title: "Admin", path: "/admin" }]
    : baseItems,
)
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader
      class="px-4 py-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center"
    >
      <Logo variant="responsive" />
    </SidebarHeader>
    <SidebarContent>
      <Main :items="items" />
    </SidebarContent>
    <SidebarFooter>
      <SidebarAppearance />
      <User :user="currentUser" />
    </SidebarFooter>
  </Sidebar>
</template>

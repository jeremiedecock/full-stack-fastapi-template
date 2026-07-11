<script setup lang="ts">
import { EllipsisVertical } from "lucide-vue-next"
import { ref } from "vue"

import type { UserPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import useAuth from "@/composables/useAuth"
import DeleteUser from "./DeleteUser.vue"
import EditUser from "./EditUser.vue"

defineProps<{
  user: UserPublic
}>()

const open = ref(false)
const { user: currentUser } = useAuth()
</script>

<template>
  <DropdownMenu v-if="user.id !== currentUser?.id" v-model:open="open">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon">
        <EllipsisVertical />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <EditUser :user="user" @success="open = false" />
      <DeleteUser :id="user.id" @success="open = false" />
    </DropdownMenuContent>
  </DropdownMenu>
</template>

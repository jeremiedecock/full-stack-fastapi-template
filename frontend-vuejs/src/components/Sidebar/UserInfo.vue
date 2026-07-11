<script setup lang="ts">
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getInitials } from "@/utils"

defineProps<{
  fullName?: string
  email?: string
}>()
</script>

<template>
  <div class="flex items-center gap-2.5 w-full min-w-0">
    <Avatar class="size-8">
      <AvatarFallback class="bg-zinc-600 text-white">
        {{ getInitials(fullName || "User") }}
      </AvatarFallback>
    </Avatar>
    <div class="flex flex-col items-start min-w-0">
      <p class="text-sm font-medium truncate w-full">{{ fullName }}</p>
      <p class="text-xs text-muted-foreground truncate w-full">{{ email }}</p>
    </div>
  </div>
</template>

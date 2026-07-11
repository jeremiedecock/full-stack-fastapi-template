<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query"
import { computed, watchEffect } from "vue"

import { type UserPublic, UsersService } from "@/client"
import AddUser from "@/components/Admin/AddUser.vue"
import { columns, type UserTableData } from "@/components/Admin/columns"
import DataTable from "@/components/Common/DataTable.vue"
import PendingUsers from "@/components/Pending/PendingUsers.vue"
import useAuth from "@/composables/useAuth"

const { user: currentUser } = useAuth()

const {
  data: users,
  isPending,
  error,
} = useQuery({
  queryKey: ["users"],
  queryFn: () => UsersService.readUsers({ skip: 0, limit: 100 }),
})

// Mirror the React version: a query error escalates to the root error page
// (useSuspenseQuery + root errorComponent).
watchEffect(() => {
  if (error.value) {
    throw error.value
  }
})

const tableData = computed<UserTableData[]>(
  () =>
    users.value?.data.map((user: UserPublic) => ({
      ...user,
      isCurrentUser: currentUser.value?.id === user.id,
    })) ?? [],
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Users</h1>
        <p class="text-muted-foreground">
          Manage user accounts and permissions
        </p>
      </div>
      <AddUser />
    </div>

    <PendingUsers v-if="isPending || !users" />
    <DataTable v-else :columns="columns" :data="tableData" />
  </div>
</template>

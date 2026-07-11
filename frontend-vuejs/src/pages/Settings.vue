<script setup lang="ts">
import { computed } from "vue"

import ChangePassword from "@/components/UserSettings/ChangePassword.vue"
import DeleteAccount from "@/components/UserSettings/DeleteAccount.vue"
import UserInformation from "@/components/UserSettings/UserInformation.vue"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import useAuth from "@/composables/useAuth"

const tabsConfig = [
  { value: "my-profile", title: "My profile", component: UserInformation },
  { value: "password", title: "Password", component: ChangePassword },
  { value: "danger-zone", title: "Danger zone", component: DeleteAccount },
]

const { user: currentUser } = useAuth()

const finalTabs = computed(() =>
  currentUser.value?.is_superuser ? tabsConfig.slice(0, 3) : tabsConfig,
)
</script>

<template>
  <div v-if="currentUser" class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">User Settings</h1>
      <p class="text-muted-foreground">
        Manage your account settings and preferences
      </p>
    </div>

    <Tabs default-value="my-profile">
      <TabsList>
        <TabsTrigger
          v-for="tab in finalTabs"
          :key="tab.value"
          :value="tab.value"
        >
          {{ tab.title }}
        </TabsTrigger>
      </TabsList>
      <TabsContent
        v-for="tab in finalTabs"
        :key="tab.value"
        :value="tab.value"
      >
        <component :is="tab.component" />
      </TabsContent>
    </Tabs>
  </div>
</template>

<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query"
  import { UsersService } from "@/client"
  import UserInformation from "@/lib/components/UserSettings/user-information.svelte"
  import ChangePassword from "@/lib/components/UserSettings/change-password.svelte"
  import DeleteAccount from "@/lib/components/UserSettings/delete-account.svelte"

  const userQuery = createQuery({
    queryKey: ["currentUser"],
    queryFn: () => UsersService.readUserMe(),
    enabled: () =>
      typeof localStorage !== "undefined" &&
      localStorage.getItem("access_token") !== null,
  })

  const tabs = [
    { value: "my-profile", title: "My profile" },
    { value: "password", title: "Password" },
    { value: "danger-zone", title: "Danger zone" },
  ]

  let activeTab = $state("my-profile")
</script>

<svelte:head><title>Settings - FastAPI Template</title></svelte:head>

{#if $userQuery.data}
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">User Settings</h1>
      <p class="text-muted-foreground">
        Manage your account settings and preferences
      </p>
    </div>

    <!-- Tabs -->
    <div>
      <div class="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground">
        {#each tabs as tab}
          <button
            type="button"
            onclick={() => (activeTab = tab.value)}
            class="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all
              {activeTab === tab.value
                ? 'bg-background text-foreground shadow'
                : 'hover:text-foreground'}"
          >
            {tab.title}
          </button>
        {/each}
      </div>

      <div class="mt-4">
        {#if activeTab === "my-profile"}
          <UserInformation user={$userQuery.data} />
        {:else if activeTab === "password"}
          <ChangePassword />
        {:else if activeTab === "danger-zone"}
          <DeleteAccount />
        {/if}
      </div>
    </div>
  </div>
{/if}

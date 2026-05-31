<script lang="ts">
  import { page } from "$app/stores"
  import AddUser from "@/lib/components/Admin/add-user.svelte"
  import UsersTable from "@/lib/components/Admin/users-table.svelte"

  const currentUserId = $derived($page.data.currentUserId as string | undefined)
</script>

<svelte:head><title>Admin - FastAPI Template</title></svelte:head>

<div class="flex flex-col gap-6">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Users</h1>
      <p class="text-muted-foreground">Manage user accounts and permissions</p>
    </div>
    <AddUser />
  </div>
  <UsersTable {currentUserId} />
</div>

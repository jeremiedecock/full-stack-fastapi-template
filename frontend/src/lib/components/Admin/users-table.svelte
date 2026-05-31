<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query"
  import { UsersService, type UserPublic } from "@/client"
  import DataTable from "@/lib/components/Common/data-table.svelte"
  import PendingUsers from "@/lib/components/Pending/pending-users.svelte"
  import UserActionsMenu from "./user-actions-menu.svelte"
  import Badge from "@/lib/components/ui/badge.svelte"
  import { cn } from "@/lib/utils"

  type Props = { currentUserId?: string }
  let { currentUserId }: Props = $props()

  const usersQuery = createQuery({
    queryKey: ["users"],
    queryFn: () => UsersService.readUsers({ skip: 0, limit: 100 }),
  })

  let currentPage = $state(0)
  const pageSize = 10

  const paginatedUsers = $derived(
    ($usersQuery.data?.data ?? []).slice(
      currentPage * pageSize,
      (currentPage + 1) * pageSize,
    ),
  )
</script>

{#if $usersQuery.isPending}
  <PendingUsers />
{:else if $usersQuery.data}
  <DataTable
    totalCount={$usersQuery.data.data.length}
    {pageSize}
    bind:currentPage
  >
    {#snippet head()}
      <tr class="border-b hover:bg-transparent">
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Full Name</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Email</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Role</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Status</th>
        <th class="h-10 px-4"><span class="sr-only">Actions</span></th>
      </tr>
    {/snippet}
    {#snippet rows()}
      {#each paginatedUsers as user}
        <tr class="border-b hover:bg-muted/50">
          <td class="p-4">
            <div class="flex items-center gap-2">
              <span class={cn("font-medium", !user.full_name && "text-muted-foreground")}>
                {user.full_name || "N/A"}
              </span>
              {#if user.id === currentUserId}
                <Badge variant="outline" class="text-xs">You</Badge>
              {/if}
            </div>
          </td>
          <td class="p-4">
            <span class="text-muted-foreground">{user.email}</span>
          </td>
          <td class="p-4">
            <Badge variant={user.is_superuser ? "default" : "secondary"}>
              {user.is_superuser ? "Superuser" : "User"}
            </Badge>
          </td>
          <td class="p-4">
            <div class="flex items-center gap-2">
              <span
                class={cn(
                  "size-2 rounded-full",
                  user.is_active ? "bg-green-500" : "bg-gray-400",
                )}
              ></span>
              <span class={user.is_active ? "" : "text-muted-foreground"}>
                {user.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </td>
          <td class="p-4">
            <div class="flex justify-end">
              <UserActionsMenu {user} {currentUserId} />
            </div>
          </td>
        </tr>
      {/each}
    {/snippet}
  </DataTable>
{/if}

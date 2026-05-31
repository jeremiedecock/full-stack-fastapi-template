<script lang="ts">
  import { ChevronsUpDown, LogOut, Settings } from "lucide-svelte"
  import type { UserPublic } from "@/client"
  import { LoginService, UsersService } from "@/client"
  import Avatar from "@/lib/components/ui/avatar.svelte"
  import { getInitials } from "@/lib/utils"
  import { goto } from "$app/navigation"
  import { getSidebarContext } from "@/lib/components/ui/sidebar-context"

  type Props = { user: UserPublic }
  let { user }: Props = $props()

  const sidebar = getSidebarContext()

  let menuOpen = $state(false)

  function logout() {
    localStorage.removeItem("access_token")
    goto("/login")
  }

  function handleMenuClick() {
    if (sidebar.isMobile) sidebar.setOpen(false)
    menuOpen = false
  }
</script>

<div class="relative">
  <button
    type="button"
    data-testid="user-menu"
    onclick={() => (menuOpen = !menuOpen)}
    class="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-sidebar-accent"
  >
    <Avatar fallback={getInitials(user.full_name ?? "User")} class="size-8" />
    <div class="flex min-w-0 flex-1 flex-col items-start text-left">
      <p class="truncate text-sm font-medium">{user.full_name}</p>
      <p class="truncate text-xs text-muted-foreground">{user.email}</p>
    </div>
    <ChevronsUpDown class="ml-auto size-4 text-muted-foreground" />
  </button>

  {#if menuOpen}
    <div
      class="fixed inset-0 z-40"
      role="button"
      tabindex="-1"
      onclick={() => (menuOpen = false)}
      onkeydown={() => {}}
    ></div>
    <div
      class="absolute bottom-full left-0 z-50 mb-1 w-56 rounded-md border bg-popover p-1 shadow-lg"
    >
      <div class="px-2 py-1.5 text-sm font-medium border-b mb-1">
        <p class="truncate">{user.full_name}</p>
        <p class="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <a
        href="/settings"
        onclick={handleMenuClick}
        class="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
      >
        <Settings class="size-4" />
        User Settings
      </a>
      <button
        type="button"
        onclick={logout}
        class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
      >
        <LogOut class="size-4" />
        Log Out
      </button>
    </div>
  {/if}
</div>

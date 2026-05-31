<script lang="ts">
  import { Briefcase, Home, Users } from "lucide-svelte"
  import { page } from "$app/stores"
  import Appearance from "@/lib/components/Common/appearance.svelte"
  import Logo from "@/lib/components/Common/logo.svelte"
  import Sidebar from "@/lib/components/ui/sidebar.svelte"
  import SidebarUser from "./sidebar-user.svelte"
  import { createQuery } from "@tanstack/svelte-query"
  import { UsersService } from "@/client"

  const currentUserQuery = createQuery({
    queryKey: ["currentUser"],
    queryFn: () => UsersService.readUserMe(),
    enabled: () => typeof localStorage !== "undefined" && localStorage.getItem("access_token") !== null,
  })

  const baseItems = [
    { icon: Home, title: "Dashboard", path: "/" },
    { icon: Briefcase, title: "Items", path: "/items" },
  ]

  const items = $derived(
    $currentUserQuery.data?.is_superuser
      ? [...baseItems, { icon: Users, title: "Admin", path: "/admin" }]
      : baseItems,
  )

  const currentPath = $derived($page.url.pathname)
</script>

<Sidebar>
  <!-- Header -->
  <div class="px-4 py-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center flex">
    <Logo variant="full" />
  </div>

  <!-- Nav -->
  <div class="flex-1 overflow-y-auto px-2">
    <nav class="flex flex-col gap-1">
      {#each items as item}
        {@const isActive = currentPath === item.path}
        <a
          href={item.path}
          class="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors
            {isActive
              ? 'bg-sidebar-primary text-sidebar-primary-foreground'
              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}"
        >
          <item.icon class="size-4 shrink-0" />
          <span class="truncate">{item.title}</span>
        </a>
      {/each}
    </nav>
  </div>

  <!-- Footer -->
  <div class="border-t p-2 flex flex-col gap-1">
    <Appearance variant="sidebar" />
    {#if $currentUserQuery.data}
      <SidebarUser user={$currentUserQuery.data} />
    {/if}
  </div>
</Sidebar>

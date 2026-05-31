<script lang="ts">
  import type { Snippet } from "svelte"
  import SidebarProvider from "@/lib/components/ui/sidebar-provider.svelte"
  import SidebarInset from "@/lib/components/ui/sidebar-inset.svelte"
  import SidebarTrigger from "@/lib/components/ui/sidebar-trigger.svelte"
  import AppSidebar from "@/lib/components/Sidebar/app-sidebar.svelte"
  import Footer from "@/lib/components/Common/footer.svelte"

  type Props = { children: Snippet }
  let { children }: Props = $props()
</script>

<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <header
      class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4"
    >
      <SidebarTrigger class="-ml-1 text-muted-foreground" />
    </header>
    <main class="flex-1 p-6 md:p-8">
      <div class="mx-auto max-w-7xl">
        {@render children()}
      </div>
    </main>
    <Footer />
  </SidebarInset>
</SidebarProvider>

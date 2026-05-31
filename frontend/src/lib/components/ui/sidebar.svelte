<script lang="ts">
  import type { Snippet } from "svelte"
  import { getSidebarContext } from "./sidebar-context"
  import { cn } from "@/lib/utils"

  type Props = { children?: Snippet; class?: string }
  let { children, class: className = "" }: Props = $props()
  const sidebar = getSidebarContext()
</script>

<!-- Mobile overlay -->
{#if sidebar.isMobile && sidebar.open}
  <div
    class="fixed inset-0 z-40 bg-black/50 md:hidden"
    role="button"
    tabindex="0"
    onclick={() => sidebar.setOpen(false)}
    onkeydown={(e) => e.key === "Escape" && sidebar.setOpen(false)}
  ></div>
{/if}

<aside
  data-collapsible={!sidebar.open ? "icon" : ""}
  class={cn(
    "group fixed left-0 top-0 z-50 flex h-full flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
    sidebar.isMobile
      ? sidebar.open
        ? "w-64 translate-x-0"
        : "-translate-x-full w-64"
      : sidebar.open
        ? "w-64"
        : "w-14",
    className,
  )}
>
  {@render children?.()}
</aside>

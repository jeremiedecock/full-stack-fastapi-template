<script lang="ts">
  import type { Snippet } from "svelte"
  import { getSidebarContext } from "./sidebar-context"
  import { cn } from "@/lib/utils"

  type Props = { children?: Snippet; class?: string }
  let { children, class: className = "" }: Props = $props()
  const sidebar = getSidebarContext()
</script>

<div
  class={cn(
    "flex min-h-svh flex-1 flex-col transition-all duration-300",
    !sidebar.isMobile && (sidebar.open ? "ml-64" : "ml-14"),
    className,
  )}
>
  {@render children?.()}
</div>

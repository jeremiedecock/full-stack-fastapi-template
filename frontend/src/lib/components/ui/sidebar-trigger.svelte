<script lang="ts">
  import { PanelLeft } from "lucide-svelte"
  import { getSidebarContext } from "./sidebar-context"
  import { cn } from "@/lib/utils"

  type Props = { class?: string }
  let { class: className = "" }: Props = $props()
  const sidebar = getSidebarContext()
</script>

<button
  type="button"
  onclick={() => sidebar.toggle()}
  class={cn(
    "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground",
    className,
  )}
  aria-label="Toggle sidebar"
>
  <PanelLeft class="size-4" />
</button>

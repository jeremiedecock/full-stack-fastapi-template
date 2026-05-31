<script lang="ts">
  import { cn } from "@/lib/utils"
  type Props = { class?: string; orientation?: "horizontal" | "vertical" }
  let { class: className = "", orientation = "horizontal" }: Props = $props()
</script>

<div
  role="separator"
  class={cn(
    "shrink-0 bg-border",
    orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
    className,
  )}
></div>

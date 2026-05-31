<script lang="ts">
  import type { Snippet } from "svelte"
  import { cn } from "@/lib/utils"

  type Props = {
    class?: string
    fallback?: string
    children?: Snippet
    fallbackChildren?: Snippet
  }

  let {
    class: className = "",
    fallback = "",
    children,
    fallbackChildren,
  }: Props = $props()
</script>

<span
  class={cn(
    "relative flex size-8 shrink-0 overflow-hidden rounded-full",
    className,
  )}
>
  {#if children}
    {@render children()}
  {:else}
    <span
      class="flex size-full items-center justify-center rounded-full bg-zinc-600 text-white text-sm font-medium"
    >
      {#if fallbackChildren}
        {@render fallbackChildren()}
      {:else}
        {fallback}
      {/if}
    </span>
  {/if}
</span>

<script lang="ts">
  import type { Snippet } from "svelte"
  import { cn } from "@/lib/utils"

  type Props = {
    class?: string
    children?: Snippet
    head?: Snippet
    body?: Snippet
  }
  let { class: className = "", children, head, body }: Props = $props()
</script>

<div class="relative w-full overflow-auto">
  <table class={cn("w-full caption-bottom text-sm", className)}>
    {#if head}
      <thead class="[&_tr]:border-b">
        {@render head()}
      </thead>
    {/if}
    {#if body}
      <tbody class="[&_tr:last-child]:border-0">
        {@render body()}
      </tbody>
    {/if}
    {@render children?.()}
  </table>
</div>

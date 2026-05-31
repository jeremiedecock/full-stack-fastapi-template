<script lang="ts">
  import { Eye, EyeOff } from "lucide-svelte"
  import type { HTMLInputAttributes } from "svelte/elements"
  import { cn } from "@/lib/utils"

  type Props = Omit<HTMLInputAttributes, "type"> & { class?: string }

  let { class: className = "", value = $bindable(""), ...restProps }: Props =
    $props()
  let showPassword = $state(false)
</script>

<div class="relative">
  <input
    type={showPassword ? "text" : "password"}
    class={cn(
      "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 pr-10 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    bind:value
    {...restProps}
  />
  <button
    type="button"
    class="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
    onclick={() => (showPassword = !showPassword)}
    tabindex={-1}
  >
    {#if showPassword}
      <EyeOff class="size-4" />
    {:else}
      <Eye class="size-4" />
    {/if}
  </button>
</div>

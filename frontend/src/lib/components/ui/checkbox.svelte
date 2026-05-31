<script lang="ts">
  import { Check } from "lucide-svelte"
  import { cn } from "@/lib/utils"

  type Props = {
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
    class?: string
    disabled?: boolean
    id?: string
  }

  let {
    checked = $bindable(false),
    onCheckedChange,
    class: className = "",
    disabled = false,
    id,
    ...restProps
  }: Props = $props()

  function toggle() {
    if (disabled) return
    checked = !checked
    onCheckedChange?.(checked)
  }
</script>

<button
  role="checkbox"
  aria-checked={checked}
  {disabled}
  {id}
  type="button"
  onclick={toggle}
  class={cn(
    "peer size-4 shrink-0 rounded-sm border border-primary shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
    checked ? "bg-primary text-primary-foreground" : "bg-background",
    className,
  )}
  {...restProps}
>
  {#if checked}
    <Check class="size-3 text-current" />
  {/if}
</button>

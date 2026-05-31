<script lang="ts">
  import { LoaderCircle } from "lucide-svelte"
  import type { Snippet } from "svelte"
  import Button from "./button.svelte"
  import type { VariantProps } from "class-variance-authority"

  type Props = {
    loading?: boolean
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    type?: "button" | "submit" | "reset"
    class?: string
    disabled?: boolean
    children?: Snippet
  }

  let {
    loading = false,
    variant = "default",
    type = "button",
    class: className = "",
    disabled = false,
    children,
    ...restProps
  }: Props = $props()
</script>

<Button
  {variant}
  {type}
  class={className}
  disabled={disabled || loading}
  {...restProps}
>
  {#if loading}
    <LoaderCircle class="mr-2 size-4 animate-spin" />
  {/if}
  {@render children?.()}
</Button>

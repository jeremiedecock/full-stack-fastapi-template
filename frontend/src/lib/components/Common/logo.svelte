<script lang="ts">
  import { themeStore } from "@/lib/stores/theme.svelte"
  import { cn } from "@/lib/utils"

  type Props = {
    variant?: "full" | "icon" | "responsive"
    class?: string
    asLink?: boolean
  }

  let { variant = "full", class: className = "", asLink = true }: Props =
    $props()

  const isDark = $derived(themeStore.resolvedTheme === "dark")
  const fullLogo = $derived(
    isDark
      ? "/assets/images/fastapi-logo-light.svg"
      : "/assets/images/fastapi-logo.svg",
  )
  const iconLogo = $derived(
    isDark
      ? "/assets/images/fastapi-icon-light.svg"
      : "/assets/images/fastapi-icon.svg",
  )
</script>

{#if asLink}
  <a href="/">
    {#if variant === "responsive"}
      <img
        src={fullLogo}
        alt="FastAPI"
        class={cn("h-6 w-auto sidebar-open:block sidebar-icon:hidden", className)}
      />
      <img
        src={iconLogo}
        alt="FastAPI"
        class={cn("size-5 hidden", className)}
      />
    {:else}
      <img
        src={variant === "full" ? fullLogo : iconLogo}
        alt="FastAPI"
        class={cn(variant === "full" ? "h-6 w-auto" : "size-5", className)}
      />
    {/if}
  </a>
{:else if variant === "responsive"}
  <!-- When collapsed show icon, when expanded show full -->
  <img
    src={fullLogo}
    alt="FastAPI"
    class={cn(
      "h-6 w-auto group-data-[collapsible=icon]:hidden",
      className,
    )}
  />
  <img
    src={iconLogo}
    alt="FastAPI"
    class={cn(
      "size-5 hidden group-data-[collapsible=icon]:block",
      className,
    )}
  />
{:else}
  <img
    src={variant === "full" ? fullLogo : iconLogo}
    alt="FastAPI"
    class={cn(variant === "full" ? "h-6 w-auto" : "size-5", className)}
  />
{/if}

<script lang="ts">
  import { Monitor, Moon, Sun } from "lucide-svelte"
  import { themeStore, type Theme } from "@/lib/stores/theme.svelte"
  import { getSidebarContext } from "@/lib/components/ui/sidebar-context"
  import { getContext } from "svelte"

  // variant: sidebar uses SidebarMenuButton style; standalone uses icon button
  type Props = { variant?: "sidebar" | "standalone" }
  let { variant = "standalone" }: Props = $props()

  // try to get sidebar context (may not exist outside sidebar)
  let sidebarCtx = $derived.by(() => {
    try {
      return getSidebarContext()
    } catch {
      return null
    }
  })

  const themes: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ]

  let dropdownOpen = $state(false)

  function setTheme(t: Theme) {
    themeStore.setTheme(t)
    dropdownOpen = false
  }
</script>

<div class="relative">
  {#if variant === "sidebar"}
    <button
      type="button"
      data-testid="theme-button"
      onclick={() => (dropdownOpen = !dropdownOpen)}
      class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    >
      {#if themeStore.theme === "dark"}
        <Moon class="size-4 text-muted-foreground" />
      {:else if themeStore.theme === "light"}
        <Sun class="size-4 text-muted-foreground" />
      {:else}
        <Monitor class="size-4 text-muted-foreground" />
      {/if}
      <span>Appearance</span>
    </button>
  {:else}
    <button
      type="button"
      data-testid="theme-button"
      onclick={() => (dropdownOpen = !dropdownOpen)}
      class="inline-flex size-9 items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground"
    >
      <Sun
        class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
      />
      <Moon
        class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
      />
      <span class="sr-only">Toggle theme</span>
    </button>
  {/if}

  {#if dropdownOpen}
    <div
      class="fixed inset-0 z-40"
      role="button"
      tabindex="-1"
      onclick={() => (dropdownOpen = false)}
      onkeydown={() => {}}
    ></div>
    <div
      class="absolute z-50 mt-1 min-w-32 rounded-md border bg-popover p-1 shadow-md"
      class:right-0={variant === "standalone"}
      class:left-0={variant === "sidebar"}
      style={variant === "sidebar" ? "bottom: 100%" : ""}
    >
      {#each themes as { value, label, icon: Icon }}
        <button
          type="button"
          data-testid="{value}-mode"
          onclick={() => setTheme(value)}
          class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
        >
          <Icon class="mr-2 h-4 w-4" />
          {label}
        </button>
      {/each}
    </div>
  {/if}
</div>

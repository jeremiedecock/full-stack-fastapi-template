<script lang="ts">
	import MoonIcon from "@lucide/svelte/icons/moon"
	import MonitorIcon from "@lucide/svelte/icons/monitor"
	import SunIcon from "@lucide/svelte/icons/sun"

	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js"
	import * as Sidebar from "$lib/components/ui/sidebar/index.js"
	import { themeStore } from "$lib/theme.svelte.js"

	const sidebar = Sidebar.useSidebar()

	const icons = {
		system: MonitorIcon,
		light: SunIcon,
		dark: MoonIcon,
	}
	const Icon = $derived(icons[themeStore.theme])
</script>

<Sidebar.MenuItem>
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Sidebar.MenuButton
					tooltipContent="Appearance"
					data-testid="theme-button"
					{...props}
				>
					<Icon class="size-4 text-muted-foreground" />
					<span>Appearance</span>
					<span class="sr-only">Toggle theme</span>
				</Sidebar.MenuButton>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content
			side={sidebar.isMobile ? "top" : "right"}
			align="end"
			class="w-(--bits-dropdown-menu-anchor-width) min-w-56"
		>
			<DropdownMenu.Item
				data-testid="light-mode"
				onclick={() => themeStore.setTheme("light")}
			>
				<SunIcon class="mr-2 h-4 w-4" />
				Light
			</DropdownMenu.Item>
			<DropdownMenu.Item
				data-testid="dark-mode"
				onclick={() => themeStore.setTheme("dark")}
			>
				<MoonIcon class="mr-2 h-4 w-4" />
				Dark
			</DropdownMenu.Item>
			<DropdownMenu.Item onclick={() => themeStore.setTheme("system")}>
				<MonitorIcon class="mr-2 h-4 w-4" />
				System
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</Sidebar.MenuItem>

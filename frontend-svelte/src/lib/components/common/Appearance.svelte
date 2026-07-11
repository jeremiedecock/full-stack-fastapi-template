<script lang="ts">
	import MoonIcon from "@lucide/svelte/icons/moon"
	import MonitorIcon from "@lucide/svelte/icons/monitor"
	import SunIcon from "@lucide/svelte/icons/sun"

	import { Button } from "$lib/components/ui/button/index.js"
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js"
	import { themeStore } from "$lib/theme.svelte.js"
</script>

<div class="flex items-center justify-center">
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button
					data-testid="theme-button"
					variant="outline"
					size="icon"
					{...props}
				>
					<SunIcon
						class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
					/>
					<MoonIcon
						class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
					/>
					<span class="sr-only">Toggle theme</span>
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end">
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
</div>

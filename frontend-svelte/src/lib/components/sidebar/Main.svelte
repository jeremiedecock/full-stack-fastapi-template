<script lang="ts" module>
	import type { Component } from "svelte"

	export type Item = {
		icon: Component
		title: string
		path: string
	}
</script>

<script lang="ts">
	import { page } from "$app/state"

	import * as Sidebar from "$lib/components/ui/sidebar/index.js"

	let { items }: { items: Item[] } = $props()

	const sidebar = Sidebar.useSidebar()

	const currentPath = $derived(page.url.pathname)

	const handleMenuClick = () => {
		if (sidebar.isMobile) {
			sidebar.setOpenMobile(false)
		}
	}
</script>

<Sidebar.Group>
	<Sidebar.GroupContent>
		<Sidebar.Menu>
			{#each items as item (item.title)}
				{@const isActive = currentPath === item.path}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton tooltipContent={item.title} {isActive}>
						{#snippet child({ props })}
							<a href={item.path} onclick={handleMenuClick} {...props}>
								<item.icon />
								<span>{item.title}</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			{/each}
		</Sidebar.Menu>
	</Sidebar.GroupContent>
</Sidebar.Group>

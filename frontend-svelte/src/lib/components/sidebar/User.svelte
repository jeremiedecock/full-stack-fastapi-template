<script lang="ts">
	import ChevronsUpDownIcon from "@lucide/svelte/icons/chevrons-up-down"
	import LogOutIcon from "@lucide/svelte/icons/log-out"
	import SettingsIcon from "@lucide/svelte/icons/settings"

	import type { UserPublic } from "$lib/client"
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js"
	import * as Sidebar from "$lib/components/ui/sidebar/index.js"
	import { logout } from "$lib/auth.svelte.js"
	import UserInfo from "./UserInfo.svelte"

	let { user }: { user: UserPublic | null | undefined } = $props()

	const sidebar = Sidebar.useSidebar()

	const handleMenuClick = () => {
		if (sidebar.isMobile) {
			sidebar.setOpenMobile(false)
		}
	}
</script>

{#if user}
	<Sidebar.Menu>
		<Sidebar.MenuItem>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Sidebar.MenuButton
							size="lg"
							class="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
							data-testid="user-menu"
							{...props}
						>
							<UserInfo fullName={user.full_name} email={user.email} />
							<ChevronsUpDownIcon class="ml-auto size-4 text-muted-foreground" />
						</Sidebar.MenuButton>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content
					class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
					side={sidebar.isMobile ? "bottom" : "right"}
					align="end"
					sideOffset={4}
				>
					<DropdownMenu.Label class="p-0 font-normal">
						<UserInfo fullName={user.full_name} email={user.email} />
					</DropdownMenu.Label>
					<DropdownMenu.Separator />
					<a href="/settings" onclick={handleMenuClick}>
						<DropdownMenu.Item>
							<SettingsIcon />
							User Settings
						</DropdownMenu.Item>
					</a>
					<DropdownMenu.Item onclick={() => logout()}>
						<LogOutIcon />
						Log Out
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</Sidebar.MenuItem>
	</Sidebar.Menu>
{/if}

<script lang="ts">
	import BriefcaseIcon from "@lucide/svelte/icons/briefcase"
	import HomeIcon from "@lucide/svelte/icons/home"
	import UsersIcon from "@lucide/svelte/icons/users"

	import Logo from "$lib/components/common/Logo.svelte"
	import SidebarAppearance from "$lib/components/common/SidebarAppearance.svelte"
	import * as Sidebar from "$lib/components/ui/sidebar/index.js"
	import useAuth from "$lib/auth.svelte.js"
	import Main, { type Item } from "./Main.svelte"
	import User from "./User.svelte"

	const auth = useAuth()

	const baseItems: Item[] = [
		{ icon: HomeIcon, title: "Dashboard", path: "/" },
		{ icon: BriefcaseIcon, title: "Items", path: "/items" },
	]

	const items = $derived(
		auth.user?.is_superuser
			? [...baseItems, { icon: UsersIcon, title: "Admin", path: "/admin" }]
			: baseItems,
	)
</script>

<Sidebar.Root collapsible="icon">
	<Sidebar.Header
		class="px-4 py-6 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center"
	>
		<Logo variant="responsive" />
	</Sidebar.Header>
	<Sidebar.Content>
		<Main {items} />
	</Sidebar.Content>
	<Sidebar.Footer>
		<SidebarAppearance />
		<User user={auth.user} />
	</Sidebar.Footer>
</Sidebar.Root>

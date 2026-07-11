<script lang="ts">
	import * as Tabs from "$lib/components/ui/tabs/index.js"
	import ChangePassword from "$lib/components/user-settings/ChangePassword.svelte"
	import DeleteAccount from "$lib/components/user-settings/DeleteAccount.svelte"
	import UserInformation from "$lib/components/user-settings/UserInformation.svelte"
	import useAuth from "$lib/auth.svelte.js"

	const auth = useAuth()

	const tabsConfig = [
		{ value: "my-profile", title: "My profile", component: UserInformation },
		{ value: "password", title: "Password", component: ChangePassword },
		{ value: "danger-zone", title: "Danger zone", component: DeleteAccount },
	]

	const finalTabs = $derived(
		auth.user?.is_superuser ? tabsConfig.slice(0, 3) : tabsConfig,
	)
</script>

<svelte:head>
	<title>Settings - FastAPI Template</title>
</svelte:head>

{#if auth.user}
	<div class="flex flex-col gap-6">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">User Settings</h1>
			<p class="text-muted-foreground">
				Manage your account settings and preferences
			</p>
		</div>

		<Tabs.Root value="my-profile">
			<Tabs.List>
				{#each finalTabs as tab (tab.value)}
					<Tabs.Trigger value={tab.value}>{tab.title}</Tabs.Trigger>
				{/each}
			</Tabs.List>
			{#each finalTabs as tab (tab.value)}
				<Tabs.Content value={tab.value}>
					<tab.component />
				</Tabs.Content>
			{/each}
		</Tabs.Root>
	</div>
{/if}

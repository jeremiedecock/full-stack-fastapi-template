<script lang="ts">
	import { createQuery } from "@tanstack/svelte-query"

	import { UsersService } from "$lib/client"
	import AddUser from "$lib/components/admin/AddUser.svelte"
	import UserActionsMenu from "$lib/components/admin/UserActionsMenu.svelte"
	import DataTable from "$lib/components/common/DataTable.svelte"
	import PendingUsers from "$lib/components/pending/PendingUsers.svelte"
	import { Badge } from "$lib/components/ui/badge/index.js"
	import * as Table from "$lib/components/ui/table/index.js"
	import useAuth from "$lib/auth.svelte.js"
	import { cn } from "$lib/utils.js"

	const auth = useAuth()

	const usersQuery = createQuery(() => ({
		queryKey: ["users"],
		queryFn: async () =>
			(await UsersService.readUsers({ query: { skip: 0, limit: 100 } })).data!,
	}))
</script>

<svelte:head>
	<title>Admin - FastAPI Template</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Users</h1>
			<p class="text-muted-foreground">Manage user accounts and permissions</p>
		</div>
		<AddUser />
	</div>

	{#if usersQuery.isPending}
		<PendingUsers />
	{:else if usersQuery.data}
		<DataTable data={usersQuery.data.data} columnsCount={5}>
			{#snippet header()}
				<Table.Head>Full Name</Table.Head>
				<Table.Head>Email</Table.Head>
				<Table.Head>Role</Table.Head>
				<Table.Head>Status</Table.Head>
				<Table.Head><span class="sr-only">Actions</span></Table.Head>
			{/snippet}
			{#snippet row(user)}
				{@const isCurrentUser = auth.user?.id === user.id}
				<Table.Cell>
					<div class="flex items-center gap-2">
						<span
							class={cn(
								"font-medium",
								!user.full_name && "text-muted-foreground",
							)}
						>
							{user.full_name || "N/A"}
						</span>
						{#if isCurrentUser}
							<Badge variant="outline" class="text-xs">You</Badge>
						{/if}
					</div>
				</Table.Cell>
				<Table.Cell>
					<span class="text-muted-foreground">{user.email}</span>
				</Table.Cell>
				<Table.Cell>
					<Badge variant={user.is_superuser ? "default" : "secondary"}>
						{user.is_superuser ? "Superuser" : "User"}
					</Badge>
				</Table.Cell>
				<Table.Cell>
					<div class="flex items-center gap-2">
						<span
							class={cn(
								"size-2 rounded-full",
								user.is_active ? "bg-green-500" : "bg-gray-400",
							)}
						></span>
						<span class={user.is_active ? "" : "text-muted-foreground"}>
							{user.is_active ? "Active" : "Inactive"}
						</span>
					</div>
				</Table.Cell>
				<Table.Cell>
					<div class="flex justify-end">
						<UserActionsMenu {user} {isCurrentUser} />
					</div>
				</Table.Cell>
			{/snippet}
		</DataTable>
	{/if}
</div>

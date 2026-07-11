<script lang="ts">
	import { Skeleton } from "$lib/components/ui/skeleton/index.js"
	import * as Table from "$lib/components/ui/table/index.js"
</script>

<Table.Root>
	<Table.Header>
		<Table.Row>
			<Table.Head>Full Name</Table.Head>
			<Table.Head>Email</Table.Head>
			<Table.Head>Role</Table.Head>
			<Table.Head>Status</Table.Head>
			<Table.Head>
				<span class="sr-only">Actions</span>
			</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each Array.from({ length: 5 }) as _, index (index)}
			<Table.Row>
				<Table.Cell>
					<Skeleton class="h-4 w-32" />
				</Table.Cell>
				<Table.Cell>
					<Skeleton class="h-4 w-40" />
				</Table.Cell>
				<Table.Cell>
					<Skeleton class="h-5 w-20 rounded-full" />
				</Table.Cell>
				<Table.Cell>
					<div class="flex items-center gap-2">
						<Skeleton class="size-2 rounded-full" />
						<Skeleton class="h-4 w-12" />
					</div>
				</Table.Cell>
				<Table.Cell>
					<div class="flex justify-end">
						<Skeleton class="size-8 rounded-md" />
					</div>
				</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>

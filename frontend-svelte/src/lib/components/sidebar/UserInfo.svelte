<script lang="ts">
	import * as Avatar from "$lib/components/ui/avatar/index.js"
	import { getInitials } from "$lib/utils.js"

	let { fullName, email }: { fullName?: string | null; email?: string } =
		$props()
</script>

<div class="flex items-center gap-2.5 w-full min-w-0">
	<Avatar.Root class="size-8">
		<Avatar.Fallback class="bg-zinc-600 text-white">
			{getInitials(fullName || "User")}
		</Avatar.Fallback>
	</Avatar.Root>
	<div class="flex flex-col items-start min-w-0">
		<p class="text-sm font-medium truncate w-full">{fullName}</p>
		<p class="text-xs text-muted-foreground truncate w-full">{email}</p>
	</div>
</div>

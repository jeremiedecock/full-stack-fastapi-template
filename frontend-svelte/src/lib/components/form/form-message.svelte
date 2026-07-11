<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements"
	import { cn } from "$lib/utils.js"

	let {
		class: className,
		message,
		...restProps
	}: HTMLAttributes<HTMLParagraphElement> & { message?: string } = $props()
</script>

{#if message}
	<p
		data-slot="form-message"
		class={cn("text-destructive text-sm", className)}
		{...restProps}
	>
		{message}
	</p>
{/if}

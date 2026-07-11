<script lang="ts">
	import CheckIcon from "@lucide/svelte/icons/check"
	import CopyIcon from "@lucide/svelte/icons/copy"

	import { Button } from "$lib/components/ui/button/index.js"

	let { id }: { id: string } = $props()

	let copiedText = $state<string | null>(null)
	let timeout: ReturnType<typeof setTimeout> | undefined

	const isCopied = $derived(copiedText === id)

	const copy = async () => {
		if (!navigator?.clipboard) {
			console.warn("Clipboard not supported")
			return
		}
		try {
			await navigator.clipboard.writeText(id)
			copiedText = id
			clearTimeout(timeout)
			timeout = setTimeout(() => (copiedText = null), 2000)
		} catch (error) {
			console.warn("Copy failed", error)
			copiedText = null
		}
	}
</script>

<div class="flex items-center gap-1.5 group">
	<span class="font-mono text-xs text-muted-foreground">{id}</span>
	<Button
		variant="ghost"
		size="icon"
		class="size-6 opacity-0 group-hover:opacity-100 transition-opacity"
		onclick={copy}
	>
		{#if isCopied}
			<CheckIcon class="size-3 text-green-500" />
		{:else}
			<CopyIcon class="size-3" />
		{/if}
		<span class="sr-only">Copy ID</span>
	</Button>
</div>

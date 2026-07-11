<script lang="ts">
	import EyeIcon from "@lucide/svelte/icons/eye"
	import EyeOffIcon from "@lucide/svelte/icons/eye-off"
	import type { HTMLInputAttributes } from "svelte/elements"
	import { Button } from "$lib/components/ui/button/index.js"
	import { cn, type WithElementRef } from "$lib/utils.js"

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLInputAttributes, "type">> = $props()

	let showPassword = $state(false)
</script>

<div class="relative">
	<input
		bind:this={ref}
		type={showPassword ? "text" : "password"}
		data-slot="input"
		class={cn(
			"file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 pr-10 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
			"focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
			"aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
			className,
		)}
		bind:value
		{...restProps}
	/>
	<Button
		type="button"
		variant="ghost"
		size="icon-sm"
		class="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
		onclick={() => (showPassword = !showPassword)}
		aria-label={showPassword ? "Hide password" : "Show password"}
	>
		{#if showPassword}
			<EyeOffIcon class="h-4 w-4 text-muted-foreground" />
		{:else}
			<EyeIcon class="h-4 w-4 text-muted-foreground" />
		{/if}
	</Button>
</div>

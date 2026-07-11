<script lang="ts">
	import LoaderCircleIcon from "@lucide/svelte/icons/loader-circle"
	import {
		buttonVariants,
		type ButtonProps,
	} from "$lib/components/ui/button/index.js"
	import { cn } from "$lib/utils.js"

	let {
		class: className,
		loading = false,
		disabled,
		variant = "default",
		size = "default",
		type = "button",
		ref = $bindable(null),
		children,
		...restProps
	}: ButtonProps & { loading?: boolean } = $props()
</script>

<button
	bind:this={ref}
	data-slot="button"
	class={cn(buttonVariants({ variant, size }), className)}
	{type}
	disabled={loading || disabled}
	{...restProps}
>
	{#if loading}
		<LoaderCircleIcon class="mr-2 h-5 w-5 animate-spin" />
	{/if}
	{@render children?.()}
</button>

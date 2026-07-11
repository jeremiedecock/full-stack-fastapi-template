<script lang="ts">
	import { cn } from "$lib/utils.js"
	import { themeStore } from "$lib/theme.svelte.js"

	let {
		variant = "full",
		class: className,
		asLink = true,
	}: {
		variant?: "full" | "icon" | "responsive"
		class?: string
		asLink?: boolean
	} = $props()

	const icon = "/assets/images/fastapi-icon.svg"
	const iconLight = "/assets/images/fastapi-icon-light.svg"
	const logo = "/assets/images/fastapi-logo.svg"
	const logoLight = "/assets/images/fastapi-logo-light.svg"

	const isDark = $derived(themeStore.resolvedTheme === "dark")
	const fullLogo = $derived(isDark ? logoLight : logo)
	const iconLogo = $derived(isDark ? iconLight : icon)
</script>

{#snippet content()}
	{#if variant === "responsive"}
		<img
			src={fullLogo}
			alt="FastAPI"
			class={cn("h-6 w-auto group-data-[collapsible=icon]:hidden", className)}
		/>
		<img
			src={iconLogo}
			alt="FastAPI"
			class={cn("size-5 hidden group-data-[collapsible=icon]:block", className)}
		/>
	{:else}
		<img
			src={variant === "full" ? fullLogo : iconLogo}
			alt="FastAPI"
			class={cn(variant === "full" ? "h-6 w-auto" : "size-5", className)}
		/>
	{/if}
{/snippet}

{#if asLink}
	<a href="/">
		{@render content()}
	</a>
{:else}
	{@render content()}
{/if}

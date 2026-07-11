<script lang="ts">
	import { Label } from "$lib/components/ui/label/index.js"
	import { cn } from "$lib/utils.js"
	import type { ComponentProps } from "svelte"

	let {
		class: className,
		error = false,
		children,
		...restProps
	}: ComponentProps<typeof Label> & { error?: boolean } = $props()
</script>

<Label
	data-slot="form-label"
	data-error={error}
	class={cn("data-[error=true]:text-destructive", className)}
	{...restProps}
>
	{@render children?.()}
</Label>

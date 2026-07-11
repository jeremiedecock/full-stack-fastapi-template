<script lang="ts">
	import Footer from "$lib/components/common/Footer.svelte"
	import AppSidebar from "$lib/components/sidebar/AppSidebar.svelte"
	import * as Sidebar from "$lib/components/ui/sidebar/index.js"

	let { children } = $props()
</script>

<Sidebar.Provider>
	<AppSidebar />
	<Sidebar.Inset>
		<header
			class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b px-4"
		>
			<Sidebar.Trigger class="-ml-1 text-muted-foreground" />
		</header>
		<main class="flex-1 p-6 md:p-8">
			<div class="mx-auto max-w-7xl">
				{@render children()}
			</div>
		</main>
		<Footer />
	</Sidebar.Inset>
</Sidebar.Provider>

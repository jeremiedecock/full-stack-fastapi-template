<script lang="ts">
	import useAuth from "$lib/auth.svelte.js"

	const auth = useAuth()
</script>

<svelte:head>
	<title>Dashboard - FastAPI Template</title>
</svelte:head>

<div>
	<div>
		<h1 class="text-2xl truncate max-w-sm">
			Hi, {auth.user?.full_name || auth.user?.email} 👋
		</h1>
		<p class="text-muted-foreground">Welcome back, nice to see you again!!!</p>
	</div>
</div>

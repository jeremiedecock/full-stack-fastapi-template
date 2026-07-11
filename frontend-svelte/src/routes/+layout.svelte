<script lang="ts">
	import "../app.css"
	import "$lib/api" // configures the generated API client (base URL, auth, errors)

	import {
		MutationCache,
		QueryCache,
		QueryClient,
		QueryClientProvider,
	} from "@tanstack/svelte-query"

	import { ApiError } from "$lib/api"
	import { Toaster } from "$lib/components/ui/sonner/index.js"

	let { children } = $props()

	const handleApiError = (error: Error) => {
		if (error instanceof ApiError && [401, 403].includes(error.status)) {
			localStorage.removeItem("access_token")
			window.location.href = "/login"
		}
	}

	const queryClient = new QueryClient({
		queryCache: new QueryCache({
			onError: handleApiError,
		}),
		mutationCache: new MutationCache({
			onError: handleApiError,
		}),
	})
</script>

<QueryClientProvider client={queryClient}>
	{@render children()}
	<Toaster richColors closeButton />
</QueryClientProvider>

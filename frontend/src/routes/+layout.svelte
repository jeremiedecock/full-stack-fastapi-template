<script lang="ts">
  import {
    QueryClient,
    QueryClientProvider,
    MutationCache,
    QueryCache,
  } from "@tanstack/svelte-query"
  import type { Snippet } from "svelte"
  import { browser } from "$app/environment"
  import { goto } from "$app/navigation"
  import { themeStore } from "@/lib/stores/theme.svelte"
  import Sonner from "@/lib/components/ui/sonner.svelte"
  import "../app.css"

  type Props = { children: Snippet }
  let { children }: Props = $props()

  function handleApiError(error: Error) {
    if (
      error &&
      "status" in error &&
      [401, 403].includes(error.status as number)
    ) {
      if (browser) {
        localStorage.removeItem("access_token")
        goto("/login")
      }
    }
  }

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleApiError }),
    mutationCache: new MutationCache({ onError: handleApiError }),
  })

  $effect(() => {
    if (browser) {
      return themeStore.init()
    }
  })
</script>

<svelte:head>
  <title>FastAPI Template</title>
</svelte:head>

<QueryClientProvider client={queryClient}>
  {@render children()}
  <Sonner />
</QueryClientProvider>

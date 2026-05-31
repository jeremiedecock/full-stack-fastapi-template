<script lang="ts">
  import NotFound from "@/lib/components/Common/not-found.svelte"
  import ErrorComponent from "@/lib/components/Common/error-component.svelte"
  import { page } from "$app/stores"
</script>

{#if $page.status === 404}
  <NotFound />
{:else}
  <ErrorComponent />
{/if}

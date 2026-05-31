<script lang="ts">
  import Button from "@/lib/components/ui/button.svelte"
</script>

<div
  class="flex min-h-screen items-center justify-center flex-col p-4"
  data-testid="error-component"
>
  <div class="flex items-center z-10">
    <div class="flex flex-col ml-4 items-center justify-center p-4">
      <span class="text-6xl md:text-8xl font-bold leading-none mb-4">Error</span>
      <span class="text-2xl font-bold mb-2">Oops!</span>
    </div>
  </div>
  <p class="text-lg text-muted-foreground mb-4 text-center z-10">
    Something went wrong. Please try again.
  </p>
  <a href="/"><Button>Go Home</Button></a>
</div>

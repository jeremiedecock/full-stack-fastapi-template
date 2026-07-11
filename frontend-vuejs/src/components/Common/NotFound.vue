<script setup lang="ts">
import { Button } from "@/components/ui/button"
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center flex-col p-4"
    data-testid="not-found"
  >
    <div class="flex items-center z-10">
      <div class="flex flex-col ml-4 items-center justify-center p-4">
        <span class="text-6xl md:text-8xl font-bold leading-none mb-4">
          404
        </span>
        <span class="text-2xl font-bold mb-2">Oops!</span>
      </div>
    </div>

    <p class="text-lg text-muted-foreground mb-4 text-center z-10">
      The page you are looking for was not found.
    </p>
    <div class="z-10">
      <RouterLink to="/">
        <Button class="mt-4">Go Back</Button>
      </RouterLink>
    </div>
  </div>
</template>

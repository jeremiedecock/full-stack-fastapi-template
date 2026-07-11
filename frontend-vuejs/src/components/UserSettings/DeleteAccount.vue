<script setup lang="ts">
import DeleteConfirmation from "./DeleteConfirmation.vue"
</script>

<template>
  <div class="max-w-md mt-4 rounded-lg border border-destructive/50 p-4">
    <h3 class="font-semibold text-destructive">Delete Account</h3>
    <p class="mt-1 text-sm text-muted-foreground">
      Permanently delete your account and all associated data.
    </p>
    <DeleteConfirmation />
  </div>
</template>

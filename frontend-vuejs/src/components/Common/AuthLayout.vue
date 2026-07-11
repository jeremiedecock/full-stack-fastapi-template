<script setup lang="ts">
import Appearance from "@/components/Common/Appearance.vue"
import Logo from "@/components/Common/Logo.vue"
import Footer from "./Footer.vue"
</script>

<template>
  <div class="grid min-h-svh lg:grid-cols-2">
    <div
      class="bg-muted dark:bg-zinc-900 relative hidden lg:flex lg:items-center lg:justify-center"
    >
      <Logo variant="full" class="h-16" :as-link="false" />
    </div>
    <div class="flex flex-col gap-4 p-6 md:p-10">
      <div class="flex justify-end">
        <Appearance />
      </div>
      <div class="flex flex-1 items-center justify-center">
        <div class="w-full max-w-xs">
          <slot />
        </div>
      </div>
      <Footer />
    </div>
  </div>
</template>

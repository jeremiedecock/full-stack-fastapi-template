<script setup lang="ts">
import { FaGithub, FaLinkedinIn, FaXTwitter } from "./socialIcons"

const socialLinks = [
  {
    icon: FaGithub,
    href: "https://github.com/fastapi/fastapi",
    label: "GitHub",
  },
  { icon: FaXTwitter, href: "https://x.com/fastapi", label: "X" },
  {
    icon: FaLinkedinIn,
    href: "https://linkedin.com/company/fastapi",
    label: "LinkedIn",
  },
]

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="border-t py-4 px-6">
    <div
      class="flex flex-col items-center justify-between gap-4 sm:flex-row"
    >
      <p class="text-muted-foreground text-sm">
        Full Stack FastAPI Template - {{ currentYear }}
      </p>
      <div class="flex items-center gap-4">
        <a
          v-for="{ icon, href, label } in socialLinks"
          :key="label"
          :href="href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="label"
          class="text-muted-foreground hover:text-foreground transition-colors"
        >
          <component :is="icon" class="h-5 w-5" />
        </a>
      </div>
    </div>
  </footer>
</template>

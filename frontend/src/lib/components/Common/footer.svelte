<script lang="ts">
  import { Github, Linkedin, Twitter } from "lucide-svelte"

  const socialLinks = [
    { icon: Github, href: "https://github.com/fastapi/fastapi", label: "GitHub" },
    { icon: Twitter, href: "https://x.com/fastapi", label: "X" },
    {
      icon: Linkedin,
      href: "https://linkedin.com/company/fastapi",
      label: "LinkedIn",
    },
  ]
  const currentYear = new Date().getFullYear()
</script>

<footer class="border-t py-4 px-6">
  <div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
    <p class="text-muted-foreground text-sm">
      Full Stack FastAPI Template - {currentYear}
    </p>
    <div class="flex items-center gap-4">
      {#each socialLinks as { icon: Icon, href, label }}
        <a
          {href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          class="text-muted-foreground hover:text-foreground transition-colors"
        >
          <Icon class="h-5 w-5" />
        </a>
      {/each}
    </div>
  </div>
</footer>

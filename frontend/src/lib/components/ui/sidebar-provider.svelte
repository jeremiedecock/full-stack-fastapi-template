<script lang="ts">
  import type { Snippet } from "svelte"
  import { setSidebarContext } from "./sidebar-context"

  type Props = { children?: Snippet }
  let { children }: Props = $props()

  let open = $state(true)
  let isMobile = $state(false)

  $effect(() => {
    const mq = window.matchMedia("(max-width: 768px)")
    isMobile = mq.matches
    const handler = (e: MediaQueryListEvent) => {
      isMobile = e.matches
    }
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  })

  $effect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault()
        open = !open
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  })

  setSidebarContext({
    get open() {
      return open
    },
    get isMobile() {
      return isMobile
    },
    toggle: () => {
      open = !open
    },
    setOpen: (v) => {
      open = v
    },
    setOpenMobile: (v) => {
      if (isMobile) open = v
    },
  })
</script>

{@render children?.()}

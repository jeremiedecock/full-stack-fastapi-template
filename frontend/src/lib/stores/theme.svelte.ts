export type Theme = "dark" | "light" | "system"

function createThemeStore() {
  const STORAGE_KEY = "vite-ui-theme"

  function getInitialTheme(): Theme {
    if (typeof localStorage === "undefined") return "dark"
    return (localStorage.getItem(STORAGE_KEY) as Theme) ?? "dark"
  }

  function getResolvedTheme(t: Theme): "dark" | "light" {
    if (t === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
    }
    return t
  }

  function applyTheme(t: Theme) {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    if (t === "system") {
      const sys = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      root.classList.add(sys)
    } else {
      root.classList.add(t)
    }
  }

  let theme = $state<Theme>(getInitialTheme())
  let resolvedTheme = $derived<"dark" | "light">(
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme,
  )

  return {
    get theme() {
      return theme
    },
    get resolvedTheme() {
      return resolvedTheme
    },
    setTheme(newTheme: Theme) {
      theme = newTheme
      localStorage.setItem(STORAGE_KEY, newTheme)
      applyTheme(newTheme)
    },
    init() {
      applyTheme(theme)
      const mq = window.matchMedia("(prefers-color-scheme: dark)")
      const handler = () => {
        if (theme === "system") applyTheme("system")
      }
      mq.addEventListener("change", handler)
      return () => mq.removeEventListener("change", handler)
    },
  }
}

export const themeStore = createThemeStore()

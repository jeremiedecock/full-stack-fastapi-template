import { computed, readonly, ref } from "vue"

export type Theme = "dark" | "light" | "system"

const STORAGE_KEY = "vite-ui-theme"
const DEFAULT_THEME: Theme = "dark"

const theme = ref<Theme>(
  (localStorage.getItem(STORAGE_KEY) as Theme) || DEFAULT_THEME,
)

const getResolvedTheme = (theme: Theme): "dark" | "light" => {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  }
  return theme
}

const systemDark = ref(
  window.matchMedia("(prefers-color-scheme: dark)").matches,
)

const resolvedTheme = computed<"dark" | "light">(() =>
  theme.value === "system" ? (systemDark.value ? "dark" : "light") : theme.value,
)

const updateDocumentClass = () => {
  const root = window.document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(getResolvedTheme(theme.value))
}

const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
mediaQuery.addEventListener("change", (e) => {
  systemDark.value = e.matches
  if (theme.value === "system") {
    updateDocumentClass()
  }
})

// Apply theme immediately on module load (before app mounts) to avoid a flash
updateDocumentClass()

const setTheme = (newTheme: Theme) => {
  localStorage.setItem(STORAGE_KEY, newTheme)
  theme.value = newTheme
  updateDocumentClass()
}

export const useTheme = () => {
  return {
    theme: readonly(theme),
    resolvedTheme,
    setTheme,
  }
}

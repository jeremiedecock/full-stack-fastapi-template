export type Theme = "dark" | "light" | "system"

const STORAGE_KEY = "vite-ui-theme"
const DEFAULT_THEME: Theme = "dark"

const getSystemTheme = (): "dark" | "light" =>
	window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"

const getStoredTheme = (): Theme =>
	(localStorage.getItem(STORAGE_KEY) as Theme) || DEFAULT_THEME

const resolve = (theme: Theme): "dark" | "light" =>
	theme === "system" ? getSystemTheme() : theme

const state = $state({
	theme: getStoredTheme(),
	resolvedTheme: resolve(getStoredTheme()),
})

function applyTheme(theme: Theme) {
	const root = window.document.documentElement
	root.classList.remove("light", "dark")
	root.classList.add(resolve(theme))
}

window
	.matchMedia("(prefers-color-scheme: dark)")
	.addEventListener("change", () => {
		if (state.theme === "system") {
			applyTheme("system")
			state.resolvedTheme = resolve("system")
		}
	})

export const themeStore = {
	get theme() {
		return state.theme
	},
	get resolvedTheme() {
		return state.resolvedTheme
	},
	setTheme(theme: Theme) {
		localStorage.setItem(STORAGE_KEY, theme)
		state.theme = theme
		state.resolvedTheme = resolve(theme)
		applyTheme(theme)
	},
}

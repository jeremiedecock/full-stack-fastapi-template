import type { ComputedRef, InjectionKey, Ref } from "vue"
import { inject, provide } from "vue"

export const SIDEBAR_COOKIE_NAME = "sidebar_state"
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
export const SIDEBAR_WIDTH = "16rem"
export const SIDEBAR_WIDTH_MOBILE = "18rem"
export const SIDEBAR_WIDTH_ICON = "3rem"
export const SIDEBAR_KEYBOARD_SHORTCUT = "b"

export interface SidebarContextProps {
  state: ComputedRef<"expanded" | "collapsed">
  open: ComputedRef<boolean>
  setOpen: (open: boolean) => void
  openMobile: Ref<boolean>
  setOpenMobile: (open: boolean) => void
  isMobile: Ref<boolean>
  toggleSidebar: () => void
}

export const SIDEBAR_INJECTION_KEY = Symbol(
  "sidebar",
) as InjectionKey<SidebarContextProps>

export function provideSidebarContext(context: SidebarContextProps) {
  provide(SIDEBAR_INJECTION_KEY, context)
  return context
}

export function useSidebar(): SidebarContextProps {
  const context = inject(SIDEBAR_INJECTION_KEY)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  return context
}

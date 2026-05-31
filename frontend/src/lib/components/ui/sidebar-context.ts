import { getContext, setContext } from "svelte"

export type SidebarContextType = {
  open: boolean
  isMobile: boolean
  toggle: () => void
  setOpen: (v: boolean) => void
  setOpenMobile: (v: boolean) => void
}

const SIDEBAR_KEY = Symbol("sidebar")

export function setSidebarContext(ctx: SidebarContextType) {
  setContext(SIDEBAR_KEY, ctx)
}

export function getSidebarContext(): SidebarContextType {
  return getContext(SIDEBAR_KEY)
}

import { browser } from '$app/environment'

export const ssr = false
export const prerender = false

export const load = async () => {
  // Setup OpenAPI config on the client side
  if (browser) {
    const { OpenAPI } = await import('@/client')
    OpenAPI.BASE = import.meta.env.VITE_API_URL ?? ''
    OpenAPI.TOKEN = async () => localStorage.getItem('access_token') ?? ''
  }
  return {}
}

import { browser } from '$app/environment'
import { redirect } from '@sveltejs/kit'

export const load = async ({ url }: { url: URL }) => {
  if (browser && localStorage.getItem('access_token') !== null) {
    throw redirect(302, '/')
  }
  const token = url.searchParams.get('token')
  if (!token) {
    throw redirect(302, '/login')
  }
  return { token }
}

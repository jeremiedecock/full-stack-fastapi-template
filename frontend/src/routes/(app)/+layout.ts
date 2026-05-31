import { browser } from '$app/environment'
import { redirect } from '@sveltejs/kit'

export const load = async () => {
  if (browser && localStorage.getItem('access_token') === null) {
    throw redirect(302, '/login')
  }
  return {}
}

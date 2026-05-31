import { browser } from '$app/environment'
import { redirect } from '@sveltejs/kit'
import { OpenAPI, UsersService } from '@/client'

export const load = async () => {
  if (!browser) return {}
  try {
    const user = await UsersService.readUserMe()
    if (!user.is_superuser) {
      throw redirect(302, '/')
    }
    return { currentUserId: user.id }
  } catch (e: any) {
    if (e?.status === 302 || e?.location) throw e
    throw redirect(302, '/')
  }
}

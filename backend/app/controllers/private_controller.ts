import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { getPasswordHash } from '#services/security'
import { privateUserCreateValidator } from '#validators/validators'

/*
| Test-only endpoints, exposed only when ENVIRONMENT == "local" (used by the
| frontend's Playwright e2e suite). Port of app/api/routes/private.py.
*/
export default class PrivateController {
  /**
   * POST /private/users/
   * Create a new user.
   */
  async createUser({ request }: HttpContext) {
    const data = await privateUserCreateValidator.validate(request.all())
    const user = await User.create({
      email: data.email,
      fullName: data.full_name,
      hashedPassword: await getPasswordHash(data.password),
      isActive: true,
      isSuperuser: false,
    })
    return user.toPublic()
  }
}

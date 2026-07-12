import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import HttpException from '#exceptions/http_exception'
import User from '#models/user'
import { isUuid, verifyToken } from '#services/security'

/*
| Port of the FastAPI dependencies get_current_user /
| get_current_active_superuser (app/api/deps.py), with the same status codes:
|
| - missing bearer token            -> 401 "Not authenticated"
| - invalid/expired token           -> 403 "Could not validate credentials"
| - valid token, user deleted       -> 401 "User not found" (the frontend
|   drops its stored token and redirects to /login on 401/403)
| - inactive user                   -> 400 "Inactive user"
| - not a superuser (when required) -> 403 "The user doesn't have enough privileges"
*/
export default class AuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { superuser?: boolean } = {}) {
    const header = ctx.request.header('authorization')
    if (!header || !header.toLowerCase().startsWith('bearer ')) {
      throw new HttpException(401, 'Not authenticated')
    }
    const token = header.slice('bearer '.length).trim()

    const sub = verifyToken(token)
    if (!sub || !isUuid(sub)) {
      throw new HttpException(403, 'Could not validate credentials')
    }

    const user = await User.find(sub)
    if (!user) {
      throw new HttpException(401, 'User not found')
    }
    if (!user.isActive) {
      throw new HttpException(400, 'Inactive user')
    }
    if (options.superuser && !user.isSuperuser) {
      throw new HttpException(403, "The user doesn't have enough privileges")
    }

    ctx.currentUser = user
    return next()
  }
}

declare module '@adonisjs/core/http' {
  interface HttpContext {
    currentUser: User
  }
}

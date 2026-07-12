import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import HttpException from '#exceptions/http_exception'
import Item from '#models/item'
import User from '#models/user'
import { getPasswordHash, verifyPassword } from '#services/security'
import { generateNewAccountEmail, sendEmail } from '#services/mailer'
import { emailsEnabled } from '#services/settings'
import { pagination, pickProvided, uuidParam } from '#controllers/helpers'
import {
  updatePasswordValidator,
  userCreateValidator,
  userRegisterValidator,
  userUpdateMeValidator,
  userUpdateValidator,
} from '#validators/validators'

export default class UsersController {
  /**
   * GET /users/ (superuser)
   * Retrieve users.
   */
  async readUsers({ request }: HttpContext) {
    const { skip, limit } = pagination(request)

    const countRow = await db.from(User.table).count('* as total').first()
    const users = await User.query()
      .orderBy('created_at', 'desc')
      // rowid keeps the ordering stable between rows created the same millisecond
      .orderByRaw('rowid desc')
      .offset(skip)
      .limit(limit)

    return { data: users.map((user) => user.toPublic()), count: Number(countRow.total) }
  }

  /**
   * POST /users/ (superuser)
   * Create new user.
   */
  async createUser({ request }: HttpContext) {
    const data = await userCreateValidator.validate(request.all())

    const existing = await User.findBy('email', data.email)
    if (existing) {
      throw new HttpException(400, 'The user with this email already exists in the system.')
    }

    const user = await User.create({
      email: data.email,
      hashedPassword: await getPasswordHash(data.password),
      isActive: data.is_active ?? true,
      isSuperuser: data.is_superuser ?? false,
      fullName: data.full_name ?? null,
    })

    if (emailsEnabled() && data.email) {
      const emailData = generateNewAccountEmail(data.email, data.email, data.password)
      await sendEmail({
        emailTo: data.email,
        subject: emailData.subject,
        htmlContent: emailData.htmlContent,
      })
    }
    return user.toPublic()
  }

  /**
   * PATCH /users/me
   * Update own user.
   */
  async updateUserMe({ request, currentUser }: HttpContext) {
    const data = await userUpdateMeValidator.validate(request.all())
    const provided = pickProvided(request.all(), data, ['email', 'full_name'])

    if (provided.email) {
      const existing = await User.findBy('email', provided.email)
      if (existing && existing.id !== currentUser.id) {
        throw new HttpException(409, 'User with this email already exists')
      }
    }

    if (Object.hasOwn(provided, 'email')) currentUser.email = provided.email as string
    if (Object.hasOwn(provided, 'full_name')) currentUser.fullName = provided.full_name ?? null
    await currentUser.save()
    return currentUser.toPublic()
  }

  /**
   * PATCH /users/me/password
   * Update own password.
   */
  async updatePasswordMe({ request, currentUser }: HttpContext) {
    const body = await updatePasswordValidator.validate(request.all())

    if (!(await verifyPassword(body.current_password, currentUser.hashedPassword))) {
      throw new HttpException(400, 'Incorrect password')
    }
    if (body.current_password === body.new_password) {
      throw new HttpException(400, 'New password cannot be the same as the current one')
    }
    currentUser.hashedPassword = await getPasswordHash(body.new_password)
    await currentUser.save()
    return { message: 'Password updated successfully' }
  }

  /**
   * GET /users/me
   * Get current user.
   */
  async readUserMe({ currentUser }: HttpContext) {
    return currentUser.toPublic()
  }

  /**
   * DELETE /users/me
   * Delete own user.
   */
  async deleteUserMe({ currentUser }: HttpContext) {
    if (currentUser.isSuperuser) {
      throw new HttpException(403, 'Super users are not allowed to delete themselves')
    }
    await currentUser.delete()
    return { message: 'User deleted successfully' }
  }

  /**
   * POST /users/signup
   * Create new user without the need to be logged in.
   */
  async registerUser({ request }: HttpContext) {
    const data = await userRegisterValidator.validate(request.all())

    const existing = await User.findBy('email', data.email)
    if (existing) {
      throw new HttpException(400, 'The user with this email already exists in the system')
    }

    const user = await User.create({
      email: data.email,
      hashedPassword: await getPasswordHash(data.password),
      isActive: true,
      isSuperuser: false,
      fullName: data.full_name ?? null,
    })
    return user.toPublic()
  }

  /**
   * GET /users/:user_id
   * Get a specific user by id.
   */
  async readUserById({ params, currentUser }: HttpContext) {
    const userId = uuidParam(params.user_id, 'user_id')

    if (userId === currentUser.id) {
      return currentUser.toPublic()
    }
    if (!currentUser.isSuperuser) {
      throw new HttpException(403, "The user doesn't have enough privileges")
    }
    const user = await User.find(userId)
    if (!user) {
      throw new HttpException(404, 'User not found')
    }
    return user.toPublic()
  }

  /**
   * PATCH /users/:user_id (superuser)
   * Update a user.
   */
  async updateUser({ params, request }: HttpContext) {
    const userId = uuidParam(params.user_id, 'user_id')
    const data = await userUpdateValidator.validate(request.all())
    const provided = pickProvided(request.all(), data, [
      'email',
      'password',
      'is_active',
      'is_superuser',
      'full_name',
    ])

    const user = await User.find(userId)
    if (!user) {
      throw new HttpException(404, 'The user with this id does not exist in the system')
    }
    if (provided.email) {
      const existing = await User.findBy('email', provided.email)
      if (existing && existing.id !== userId) {
        throw new HttpException(409, 'User with this email already exists')
      }
    }

    if (Object.hasOwn(provided, 'email')) user.email = provided.email as string
    if (Object.hasOwn(provided, 'is_active')) user.isActive = provided.is_active as boolean
    if (Object.hasOwn(provided, 'is_superuser')) {
      user.isSuperuser = provided.is_superuser as boolean
    }
    if (Object.hasOwn(provided, 'full_name')) user.fullName = provided.full_name ?? null
    if (provided.password) {
      user.hashedPassword = await getPasswordHash(provided.password)
    }
    await user.save()
    return user.toPublic()
  }

  /**
   * DELETE /users/:user_id (superuser)
   * Delete a user.
   */
  async deleteUser({ params, currentUser }: HttpContext) {
    const userId = uuidParam(params.user_id, 'user_id')

    const user = await User.find(userId)
    if (!user) {
      throw new HttpException(404, 'User not found')
    }
    if (user.id === currentUser.id) {
      throw new HttpException(403, 'Super users are not allowed to delete themselves')
    }
    await Item.query().where('owner_id', userId).delete()
    await user.delete()
    return { message: 'User deleted successfully' }
  }
}

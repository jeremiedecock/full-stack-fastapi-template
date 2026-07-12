import type { HttpContext } from '@adonisjs/core/http'
import HttpException from '#exceptions/http_exception'
import User from '#models/user'
import {
  createAccessToken,
  generatePasswordResetToken,
  getPasswordHash,
  verifyPassword,
  verifyPasswordResetToken,
} from '#services/security'
import { generateResetPasswordEmail, sendEmail } from '#services/mailer'
import { ACCESS_TOKEN_EXPIRE_MINUTES } from '#services/settings'
import { loginValidator, newPasswordValidator } from '#validators/validators'

export default class LoginController {
  /**
   * POST /login/access-token
   * OAuth2 compatible token login, get an access token for future requests
   */
  async accessToken({ request }: HttpContext) {
    const { username, password } = await loginValidator.validate(request.all())

    const user = await User.findBy('email', username)
    if (!user) {
      // Equalize response time with the hashing work of the found-user branch
      // (timing-attack mitigation, like the FastAPI backend's DUMMY_HASH).
      await getPasswordHash(password)
      throw new HttpException(400, 'Incorrect email or password')
    }
    if (!(await verifyPassword(password, user.hashedPassword))) {
      throw new HttpException(400, 'Incorrect email or password')
    }
    if (!user.isActive) {
      throw new HttpException(400, 'Inactive user')
    }

    return {
      access_token: createAccessToken(user.id, ACCESS_TOKEN_EXPIRE_MINUTES),
      token_type: 'bearer',
    }
  }

  /**
   * POST /login/test-token
   * Test access token
   */
  async testToken({ currentUser }: HttpContext) {
    return currentUser.toPublic()
  }

  /**
   * POST /password-recovery/:email
   * Password Recovery
   */
  async recoverPassword({ params }: HttpContext) {
    const user = await User.findBy('email', params.email)

    // Always return the same response to prevent email enumeration attacks;
    // only send an email if the user actually exists.
    if (user) {
      const token = generatePasswordResetToken(params.email)
      const emailData = generateResetPasswordEmail(user.email, params.email, token)
      await sendEmail({
        emailTo: user.email,
        subject: emailData.subject,
        htmlContent: emailData.htmlContent,
      })
    }
    return { message: 'If that email is registered, we sent a password recovery link' }
  }

  /**
   * POST /reset-password/
   * Reset password
   */
  async resetPassword({ request }: HttpContext) {
    const body = await newPasswordValidator.validate(request.all())

    const email = verifyPasswordResetToken(body.token)
    if (!email) {
      throw new HttpException(400, 'Invalid token')
    }
    const user = await User.findBy('email', email)
    if (!user) {
      // Don't reveal that the user doesn't exist -- same error as invalid token
      throw new HttpException(400, 'Invalid token')
    }
    if (!user.isActive) {
      throw new HttpException(400, 'Inactive user')
    }
    user.hashedPassword = await getPasswordHash(body.new_password)
    await user.save()
    return { message: 'Password updated successfully' }
  }

  /**
   * POST /password-recovery-html-content/:email
   * HTML Content for Password Recovery (superuser only)
   */
  async recoverPasswordHtmlContent({ params, response }: HttpContext) {
    const user = await User.findBy('email', params.email)
    if (!user) {
      throw new HttpException(404, 'The user with this username does not exist in the system.')
    }
    const token = generatePasswordResetToken(params.email)
    const emailData = generateResetPasswordEmail(user.email, params.email, token)

    response.header('subject', emailData.subject)
    return response.type('html').send(emailData.htmlContent)
  }
}

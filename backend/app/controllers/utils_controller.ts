import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { generateTestEmail, sendEmail } from '#services/mailer'

const emailToValidator = vine.compile(
  vine.object({
    email_to: vine.string().email(),
  })
)

export default class UtilsController {
  /**
   * POST /utils/test-email/ (superuser)
   * Test emails.
   */
  async testEmail({ request, response }: HttpContext) {
    const { email_to: emailTo } = await emailToValidator.validate({
      email_to: request.input('email_to'),
    })
    const emailData = generateTestEmail(emailTo)
    await sendEmail({
      emailTo,
      subject: emailData.subject,
      htmlContent: emailData.htmlContent,
    })
    return response.status(201).send({ message: 'Test email sent' })
  }

  /**
   * GET /utils/health-check/
   */
  async healthCheck({ response }: HttpContext) {
    return response.json(true)
  }
}

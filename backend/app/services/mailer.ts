import fs from 'node:fs'
import nodemailer from 'nodemailer'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import {
  EMAIL_RESET_TOKEN_EXPIRE_HOURS,
  EMAILS_FROM_EMAIL,
  EMAILS_FROM_NAME,
  FRONTEND_HOST,
  PROJECT_NAME,
  emailsEnabled,
  smtp,
} from '#services/settings'

/*
| Port of the FastAPI backend's app/utils.py email helpers. The HTML templates
| are the same files (compiled from MJML sources, see resources/email-templates):
| they only use simple {{ variable }} placeholders.
*/

export interface EmailData {
  htmlContent: string
  subject: string
}

export function renderEmailTemplate(
  templateName: string,
  context: Record<string, string | number>
): string {
  const templatePath = app.makePath('resources', 'email-templates', 'build', templateName)
  const template = fs.readFileSync(templatePath, 'utf8')
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) =>
    name in context ? String(context[name]) : match
  )
}

export async function sendEmail(options: {
  emailTo: string
  subject?: string
  htmlContent?: string
}): Promise<void> {
  // Same contract as the FastAPI backend's assert: sending without SMTP
  // configuration is a programming/configuration error.
  if (!emailsEnabled()) {
    throw new Error('no provided configuration for email variables')
  }
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.ssl,
    requireTLS: smtp.tls,
    auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
    connectionTimeout: 10_000,
  })
  try {
    const result = await transporter.sendMail({
      from: { name: EMAILS_FROM_NAME ?? '', address: EMAILS_FROM_EMAIL! },
      to: options.emailTo,
      subject: options.subject ?? '',
      html: options.htmlContent ?? '',
    })
    logger.info(`send email result: ${result.response}`)
  } catch (error) {
    // The previous backend's `emails` library never raised on SMTP failures
    // (message.send returned a response object); keep that behavior.
    logger.error(`send email failed: ${error}`)
  }
}

export function generateTestEmail(emailTo: string): EmailData {
  return {
    subject: `${PROJECT_NAME} - Test email`,
    htmlContent: renderEmailTemplate('test_email.html', {
      project_name: PROJECT_NAME,
      email: emailTo,
    }),
  }
}

export function generateResetPasswordEmail(
  emailTo: string,
  email: string,
  token: string
): EmailData {
  const link = `${FRONTEND_HOST}/reset-password?token=${token}`
  return {
    subject: `${PROJECT_NAME} - Password recovery for user ${email}`,
    htmlContent: renderEmailTemplate('reset_password.html', {
      project_name: PROJECT_NAME,
      username: email,
      email: emailTo,
      valid_hours: EMAIL_RESET_TOKEN_EXPIRE_HOURS,
      link,
    }),
  }
}

export function generateNewAccountEmail(
  emailTo: string,
  username: string,
  password: string
): EmailData {
  return {
    subject: `${PROJECT_NAME} - New account for user ${username}`,
    htmlContent: renderEmailTemplate('new_account.html', {
      project_name: PROJECT_NAME,
      username,
      password,
      email: emailTo,
      link: FRONTEND_HOST,
    }),
  }
}

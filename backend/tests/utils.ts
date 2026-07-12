import type { ApiClient } from '@japa/api-client'
import env from '#start/env'
import User from '#models/user'
import { getPasswordHash } from '#services/security'

export const API_V1_STR = '/api/v1'

/** Same fixed test account as the FastAPI suite's settings.EMAIL_TEST_USER. */
export const EMAIL_TEST_USER = 'test@example.com'

export function randomLowerString(): string {
  let out = ''
  while (out.length < 32) out += Math.random().toString(36).slice(2).replace(/[0-9]/g, '')
  return out.slice(0, 32)
}

export function randomEmail(): string {
  return `${randomLowerString()}@${randomLowerString()}.com`
}

export async function createRandomUser(): Promise<{ user: User; password: string }> {
  const password = randomLowerString()
  const user = await User.create({
    email: randomEmail(),
    hashedPassword: await getPasswordHash(password),
    isActive: true,
    isSuperuser: false,
  })
  return { user, password }
}

export async function userAuthHeaders(
  client: ApiClient,
  email: string,
  password: string
): Promise<{ Authorization: string }> {
  const response = await client
    .post(`${API_V1_STR}/login/access-token`)
    .form({ username: email, password })
  return { Authorization: `Bearer ${response.body().access_token}` }
}

export async function superuserAuthHeaders(client: ApiClient) {
  return userAuthHeaders(client, env.get('FIRST_SUPERUSER'), env.get('FIRST_SUPERUSER_PASSWORD'))
}

/**
 * Auth headers for the fixed normal test user, created on demand (port of
 * tests/utils/user.py authentication_token_from_email).
 */
export async function normalUserAuthHeaders(client: ApiClient) {
  const password = randomLowerString()
  const existing = await User.findBy('email', EMAIL_TEST_USER)
  if (existing) {
    existing.hashedPassword = await getPasswordHash(password)
    await existing.save()
  } else {
    await User.create({
      email: EMAIL_TEST_USER,
      hashedPassword: await getPasswordHash(password),
      isActive: true,
      isSuperuser: false,
    })
  }
  return userAuthHeaders(client, EMAIL_TEST_USER, password)
}

export async function createRandomItem(ownerId?: string) {
  const { default: Item } = await import('#models/item')
  let owner = ownerId
  if (!owner) {
    const { user } = await createRandomUser()
    owner = user.id
  }
  return Item.create({
    title: randomLowerString(),
    description: randomLowerString(),
    ownerId: owner,
  })
}

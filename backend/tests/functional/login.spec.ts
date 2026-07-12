import { test } from '@japa/runner'
import env from '#start/env'
import User from '#models/user'
import { generatePasswordResetToken, verifyPassword } from '#services/security'
import {
  API_V1_STR,
  createRandomUser,
  normalUserAuthHeaders,
  randomLowerString,
  superuserAuthHeaders,
  userAuthHeaders,
} from '#tests/utils'

test.group('login', () => {
  test('get access token', async ({ client, assert }) => {
    const response = await client.post(`${API_V1_STR}/login/access-token`).form({
      username: env.get('FIRST_SUPERUSER'),
      password: env.get('FIRST_SUPERUSER_PASSWORD'),
    })
    response.assertStatus(200)
    assert.exists(response.body().access_token)
    assert.equal(response.body().token_type, 'bearer')
  })

  test('get access token incorrect password', async ({ client }) => {
    const response = await client.post(`${API_V1_STR}/login/access-token`).form({
      username: env.get('FIRST_SUPERUSER'),
      password: 'incorrect',
    })
    response.assertStatus(400)
  })

  test('use access token', async ({ client, assert }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.post(`${API_V1_STR}/login/test-token`).headers(headers)
    response.assertStatus(200)
    assert.properties(response.body(), ['email'])
  })

  test('recover password', async ({ client }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/password-recovery/test@example.com`)
      .headers(headers)
    response.assertStatus(200)
    response.assertBody({
      message: 'If that email is registered, we sent a password recovery link',
    })
  })

  test('recover password user not exists', async ({ client }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/password-recovery/jVgQr@example.com`)
      .headers(headers)
    // Same generic message, to prevent email enumeration attacks
    response.assertStatus(200)
    response.assertBody({
      message: 'If that email is registered, we sent a password recovery link',
    })
  })

  test('reset password', async ({ client, assert }) => {
    const { user, password } = await createRandomUser()
    const newPassword = randomLowerString()
    const token = generatePasswordResetToken(user.email)
    const headers = await userAuthHeaders(client, user.email, password)

    const response = await client
      .post(`${API_V1_STR}/reset-password/`)
      .headers(headers)
      .json({ new_password: newPassword, token })
    response.assertStatus(200)
    response.assertBody({ message: 'Password updated successfully' })

    await user.refresh()
    assert.isTrue(await verifyPassword(newPassword, user.hashedPassword))
  })

  test('reset password invalid token', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/reset-password/`)
      .headers(headers)
      .json({ new_password: 'changethis', token: 'invalid' })
    response.assertStatus(400)
    response.assertBody({ detail: 'Invalid token' })
  })

  test('access token from the previous FastAPI backend still works', async ({ client, assert }) => {
    // The FastAPI backend signed HS256 JWTs with SECRET_KEY and the user id
    // as `sub`; such tokens must remain valid across the backend migration.
    const jwt = await import('jsonwebtoken')
    const user = await User.findByOrFail('email', env.get('FIRST_SUPERUSER'))
    const legacyToken = jwt.default.sign(
      { exp: Math.floor(Date.now() / 1000) + 3600, sub: user.id },
      env.get('SECRET_KEY'),
      { algorithm: 'HS256', noTimestamp: true }
    )
    const response = await client
      .get(`${API_V1_STR}/users/me`)
      .headers({ Authorization: `Bearer ${legacyToken}` })
    response.assertStatus(200)
    assert.equal(response.body().email, user.email)
  })
})

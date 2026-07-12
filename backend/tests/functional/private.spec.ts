import { test } from '@japa/runner'
import User from '#models/user'
import { API_V1_STR, randomEmail } from '#tests/utils'

test.group('private', () => {
  test('create user', async ({ client, assert }) => {
    const email = randomEmail()
    const response = await client.post(`${API_V1_STR}/private/users/`).json({
      email,
      password: 'password123',
      full_name: 'Pollo Listo',
    })
    response.assertStatus(200)
    const user = await User.findBy('email', email)
    assert.exists(user)
    assert.equal(user!.email, response.body().email)
    assert.equal(user!.fullName, response.body().full_name)
  })
})

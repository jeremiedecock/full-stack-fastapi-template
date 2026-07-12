import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import env from '#start/env'
import User from '#models/user'
import { verifyPassword } from '#services/security'
import {
  API_V1_STR,
  EMAIL_TEST_USER,
  createRandomUser,
  normalUserAuthHeaders,
  randomEmail,
  randomLowerString,
  superuserAuthHeaders,
  userAuthHeaders,
} from '#tests/utils'

test.group('users', () => {
  test('get users superuser me', async ({ client, assert }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/me`).headers(headers)
    const currentUser = response.body()
    assert.isTrue(currentUser.is_active)
    assert.isTrue(currentUser.is_superuser)
    assert.equal(currentUser.email, env.get('FIRST_SUPERUSER'))
  })

  test('get users normal user me', async ({ client, assert }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/me`).headers(headers)
    const currentUser = response.body()
    assert.isTrue(currentUser.is_active)
    assert.isFalse(currentUser.is_superuser)
    assert.equal(currentUser.email, EMAIL_TEST_USER)
  })

  test('create user new email', async ({ client, assert }) => {
    const headers = await superuserAuthHeaders(client)
    const email = randomEmail()
    const response = await client
      .post(`${API_V1_STR}/users/`)
      .headers(headers)
      .json({ email, password: randomLowerString() })
    response.assertStatus(200)
    const user = await User.findBy('email', email)
    assert.exists(user)
    assert.equal(user!.email, response.body().email)
  })

  test('get existing user as superuser', async ({ client, assert }) => {
    const { user } = await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(200)
    assert.equal(response.body().email, user.email)
  })

  test('get non existing user as superuser', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/${randomUUID()}`).headers(headers)
    response.assertStatus(404)
    response.assertBody({ detail: 'User not found' })
  })

  test('get existing user current user', async ({ client, assert }) => {
    const { user, password } = await createRandomUser()
    const headers = await userAuthHeaders(client, user.email, password)
    const response = await client.get(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(200)
    assert.equal(response.body().email, user.email)
  })

  test('get existing user permissions error', async ({ client }) => {
    const { user } = await createRandomUser()
    const headers = await normalUserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: "The user doesn't have enough privileges" })
  })

  test('get non existing user permissions error', async ({ client }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/${randomUUID()}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: "The user doesn't have enough privileges" })
  })

  test('create user existing username', async ({ client, assert }) => {
    const { user } = await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/users/`)
      .headers(headers)
      .json({ email: user.email, password: randomLowerString() })
    response.assertStatus(400)
    assert.notProperty(response.body(), '_id')
  })

  test('create user by normal user', async ({ client }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/users/`)
      .headers(headers)
      .json({ email: randomEmail(), password: randomLowerString() })
    response.assertStatus(403)
  })

  test('retrieve users', async ({ client, assert }) => {
    await createRandomUser()
    await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/users/`).headers(headers)
    const allUsers = response.body()
    assert.isAbove(allUsers.data.length, 1)
    assert.property(allUsers, 'count')
    for (const user of allUsers.data) {
      assert.property(user, 'email')
    }
  })

  test('update user me', async ({ client, assert }) => {
    const headers = await normalUserAuthHeaders(client)
    const fullName = 'Updated Name'
    const email = randomEmail()
    const response = await client
      .patch(`${API_V1_STR}/users/me`)
      .headers(headers)
      .json({ full_name: fullName, email })
    response.assertStatus(200)
    assert.equal(response.body().email, email)
    assert.equal(response.body().full_name, fullName)

    const userDb = await User.findBy('email', email)
    assert.exists(userDb)
    assert.equal(userDb!.fullName, fullName)

    // Restore the fixed test user email for the other tests
    userDb!.email = EMAIL_TEST_USER
    await userDb!.save()
  })

  test('update password me', async ({ client, assert }) => {
    const headers = await superuserAuthHeaders(client)
    const newPassword = randomLowerString()
    const response = await client
      .patch(`${API_V1_STR}/users/me/password`)
      .headers(headers)
      .json({
        current_password: env.get('FIRST_SUPERUSER_PASSWORD'),
        new_password: newPassword,
      })
    response.assertStatus(200)
    response.assertBody({ message: 'Password updated successfully' })

    const userDb = await User.findByOrFail('email', env.get('FIRST_SUPERUSER'))
    assert.isTrue(await verifyPassword(newPassword, userDb.hashedPassword))

    // Revert to the old password to keep consistency in tests
    const revert = await client
      .patch(`${API_V1_STR}/users/me/password`)
      .headers(headers)
      .json({
        current_password: newPassword,
        new_password: env.get('FIRST_SUPERUSER_PASSWORD'),
      })
    revert.assertStatus(200)
    await userDb.refresh()
    assert.isTrue(await verifyPassword(env.get('FIRST_SUPERUSER_PASSWORD'), userDb.hashedPassword))
  })

  test('update password me incorrect password', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const newPassword = randomLowerString()
    const response = await client
      .patch(`${API_V1_STR}/users/me/password`)
      .headers(headers)
      .json({ current_password: newPassword, new_password: newPassword })
    response.assertStatus(400)
    response.assertBody({ detail: 'Incorrect password' })
  })

  test('update user me email exists', async ({ client }) => {
    const { user } = await createRandomUser()
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .patch(`${API_V1_STR}/users/me`)
      .headers(headers)
      .json({ email: user.email })
    response.assertStatus(409)
    response.assertBody({ detail: 'User with this email already exists' })
  })

  test('update password me same password error', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .patch(`${API_V1_STR}/users/me/password`)
      .headers(headers)
      .json({
        current_password: env.get('FIRST_SUPERUSER_PASSWORD'),
        new_password: env.get('FIRST_SUPERUSER_PASSWORD'),
      })
    response.assertStatus(400)
    response.assertBody({ detail: 'New password cannot be the same as the current one' })
  })

  test('register user', async ({ client, assert }) => {
    const email = randomEmail()
    const password = randomLowerString()
    const fullName = randomLowerString()
    const response = await client
      .post(`${API_V1_STR}/users/signup`)
      .json({ email, password, full_name: fullName })
    response.assertStatus(200)
    assert.equal(response.body().email, email)
    assert.equal(response.body().full_name, fullName)

    const userDb = await User.findBy('email', email)
    assert.exists(userDb)
    assert.isTrue(await verifyPassword(password, userDb!.hashedPassword))
  })

  test('register user already exists error', async ({ client }) => {
    const response = await client.post(`${API_V1_STR}/users/signup`).json({
      email: env.get('FIRST_SUPERUSER'),
      password: randomLowerString(),
      full_name: randomLowerString(),
    })
    response.assertStatus(400)
    response.assertBody({ detail: 'The user with this email already exists in the system' })
  })

  test('update user', async ({ client, assert }) => {
    const { user } = await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .patch(`${API_V1_STR}/users/${user.id}`)
      .headers(headers)
      .json({ full_name: 'Updated_full_name' })
    response.assertStatus(200)
    assert.equal(response.body().full_name, 'Updated_full_name')

    await user.refresh()
    assert.equal(user.fullName, 'Updated_full_name')
  })

  test('update user not exists', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .patch(`${API_V1_STR}/users/${randomUUID()}`)
      .headers(headers)
      .json({ full_name: 'Updated_full_name' })
    response.assertStatus(404)
    response.assertBody({ detail: 'The user with this id does not exist in the system' })
  })

  test('update user email exists', async ({ client }) => {
    const { user } = await createRandomUser()
    const { user: user2 } = await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .patch(`${API_V1_STR}/users/${user.id}`)
      .headers(headers)
      .json({ email: user2.email })
    response.assertStatus(409)
    response.assertBody({ detail: 'User with this email already exists' })
  })

  test('delete user me', async ({ client, assert }) => {
    const { user, password } = await createRandomUser()
    const headers = await userAuthHeaders(client, user.email, password)
    const response = await client.delete(`${API_V1_STR}/users/me`).headers(headers)
    response.assertStatus(200)
    response.assertBody({ message: 'User deleted successfully' })
    assert.isNull(await User.find(user.id))
  })

  test('delete user me as superuser', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/me`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: 'Super users are not allowed to delete themselves' })
  })

  test('delete user super user', async ({ client, assert }) => {
    const { user } = await createRandomUser()
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(200)
    response.assertBody({ message: 'User deleted successfully' })
    assert.isNull(await User.find(user.id))
  })

  test('delete user not found', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/${randomUUID()}`).headers(headers)
    response.assertStatus(404)
    response.assertBody({ detail: 'User not found' })
  })

  test('delete user current super user error', async ({ client }) => {
    const superUser = await User.findByOrFail('email', env.get('FIRST_SUPERUSER'))
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/${superUser.id}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: 'Super users are not allowed to delete themselves' })
  })

  test('delete user without privileges', async ({ client }) => {
    const { user } = await createRandomUser()
    const headers = await normalUserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: "The user doesn't have enough privileges" })
  })

  test('deleting a user cascades to their items', async ({ client, assert }) => {
    // The FK is declared ON DELETE CASCADE and PRAGMA foreign_keys is enabled
    // per connection; this test protects that wiring.
    const { default: Item } = await import('#models/item')
    const { user } = await createRandomUser()
    const item = await Item.create({ title: 'orphan-to-be', ownerId: user.id })
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/users/${user.id}`).headers(headers)
    response.assertStatus(200)
    assert.isNull(await Item.find(item.id))
  })
})

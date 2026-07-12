import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import {
  API_V1_STR,
  createRandomItem,
  normalUserAuthHeaders,
  superuserAuthHeaders,
} from '#tests/utils'

test.group('items', () => {
  test('create item', async ({ client, assert }) => {
    const headers = await superuserAuthHeaders(client)
    const data = { title: 'Foo', description: 'Fighters' }
    const response = await client.post(`${API_V1_STR}/items/`).headers(headers).json(data)
    response.assertStatus(200)
    const content = response.body()
    assert.equal(content.title, data.title)
    assert.equal(content.description, data.description)
    assert.properties(content, ['id', 'owner_id'])
  })

  test('read item', async ({ client, assert }) => {
    const item = await createRandomItem()
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/items/${item.id}`).headers(headers)
    response.assertStatus(200)
    const content = response.body()
    assert.equal(content.title, item.title)
    assert.equal(content.description, item.description)
    assert.equal(content.id, item.id)
    assert.equal(content.owner_id, item.ownerId)
  })

  test('read item not found', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/items/${randomUUID()}`).headers(headers)
    response.assertStatus(404)
    response.assertBody({ detail: 'Item not found' })
  })

  test('read item not enough permissions', async ({ client }) => {
    const item = await createRandomItem()
    const headers = await normalUserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/items/${item.id}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: 'Not enough permissions' })
  })

  test('read items', async ({ client, assert }) => {
    await createRandomItem()
    await createRandomItem()
    const headers = await superuserAuthHeaders(client)
    const response = await client.get(`${API_V1_STR}/items/`).headers(headers)
    response.assertStatus(200)
    assert.isAtLeast(response.body().data.length, 2)
    assert.property(response.body(), 'count')
  })

  test('update item', async ({ client, assert }) => {
    const item = await createRandomItem()
    const headers = await superuserAuthHeaders(client)
    const data = { title: 'Updated title', description: 'Updated description' }
    const response = await client.put(`${API_V1_STR}/items/${item.id}`).headers(headers).json(data)
    response.assertStatus(200)
    const content = response.body()
    assert.equal(content.title, data.title)
    assert.equal(content.description, data.description)
    assert.equal(content.id, item.id)
    assert.equal(content.owner_id, item.ownerId)
  })

  test('update item not found', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .put(`${API_V1_STR}/items/${randomUUID()}`)
      .headers(headers)
      .json({ title: 'Updated title', description: 'Updated description' })
    response.assertStatus(404)
    response.assertBody({ detail: 'Item not found' })
  })

  test('update item not enough permissions', async ({ client }) => {
    const item = await createRandomItem()
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .put(`${API_V1_STR}/items/${item.id}`)
      .headers(headers)
      .json({ title: 'Updated title', description: 'Updated description' })
    response.assertStatus(403)
    response.assertBody({ detail: 'Not enough permissions' })
  })

  test('delete item', async ({ client }) => {
    const item = await createRandomItem()
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/items/${item.id}`).headers(headers)
    response.assertStatus(200)
    response.assertBody({ message: 'Item deleted successfully' })
  })

  test('delete item not found', async ({ client }) => {
    const headers = await superuserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/items/${randomUUID()}`).headers(headers)
    response.assertStatus(404)
    response.assertBody({ detail: 'Item not found' })
  })

  test('delete item not enough permissions', async ({ client }) => {
    const item = await createRandomItem()
    const headers = await normalUserAuthHeaders(client)
    const response = await client.delete(`${API_V1_STR}/items/${item.id}`).headers(headers)
    response.assertStatus(403)
    response.assertBody({ detail: 'Not enough permissions' })
  })
})

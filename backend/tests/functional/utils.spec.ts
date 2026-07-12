import { test } from '@japa/runner'
import { API_V1_STR, normalUserAuthHeaders, superuserAuthHeaders } from '#tests/utils'

test.group('utils', () => {
  test('health check', async ({ client, assert }) => {
    const response = await client.get(`${API_V1_STR}/utils/health-check/`)
    response.assertStatus(200)
    // superagent maps a bare-boolean JSON body to {}, so check the raw text
    assert.equal(response.response.text, 'true')
  })

  test('test email requires superuser', async ({ client }) => {
    const headers = await normalUserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/utils/test-email/?email_to=test@example.com`)
      .headers(headers)
    response.assertStatus(403)
  })

  test('test email', async ({ client }) => {
    // SMTP points at a closed port in .env.test: the send failure is swallowed
    // (like the previous backend's `emails` library) and the API answers 201.
    const headers = await superuserAuthHeaders(client)
    const response = await client
      .post(`${API_V1_STR}/utils/test-email/?email_to=test@example.com`)
      .headers(headers)
    response.assertStatus(201)
    response.assertBody({ message: 'Test email sent' })
  })
})

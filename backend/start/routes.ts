/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| Same API surface as the FastAPI backend (see openapi.json at the project
| root, exported from it as the contract of record): everything under
| /api/v1, same paths, same methods, same auth requirements.
*/

import fs from 'node:fs'
import router from '@adonisjs/core/services/router'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import { middleware } from '#start/kernel'
import { PROJECT_NAME } from '#services/settings'

const LoginController = () => import('#controllers/login_controller')
const UsersController = () => import('#controllers/users_controller')
const ItemsController = () => import('#controllers/items_controller')
const UtilsController = () => import('#controllers/utils_controller')
const PrivateController = () => import('#controllers/private_controller')

router
  .group(() => {
    /*
    | login
    */
    router.post('/login/access-token', [LoginController, 'accessToken'])
    router.post('/login/test-token', [LoginController, 'testToken']).use(middleware.auth())
    router.post('/password-recovery/:email', [LoginController, 'recoverPassword'])
    router.post('/reset-password', [LoginController, 'resetPassword'])
    router
      .post('/password-recovery-html-content/:email', [
        LoginController,
        'recoverPasswordHtmlContent',
      ])
      .use(middleware.auth({ superuser: true }))

    /*
    | users
    */
    router.get('/users', [UsersController, 'readUsers']).use(middleware.auth({ superuser: true }))
    router.post('/users', [UsersController, 'createUser']).use(middleware.auth({ superuser: true }))
    router.get('/users/me', [UsersController, 'readUserMe']).use(middleware.auth())
    router.delete('/users/me', [UsersController, 'deleteUserMe']).use(middleware.auth())
    router.patch('/users/me', [UsersController, 'updateUserMe']).use(middleware.auth())
    router.patch('/users/me/password', [UsersController, 'updatePasswordMe']).use(middleware.auth())
    router.post('/users/signup', [UsersController, 'registerUser'])
    router.get('/users/:user_id', [UsersController, 'readUserById']).use(middleware.auth())
    router
      .patch('/users/:user_id', [UsersController, 'updateUser'])
      .use(middleware.auth({ superuser: true }))
    router
      .delete('/users/:user_id', [UsersController, 'deleteUser'])
      .use(middleware.auth({ superuser: true }))

    /*
    | items
    */
    router.get('/items', [ItemsController, 'readItems']).use(middleware.auth())
    router.post('/items', [ItemsController, 'createItem']).use(middleware.auth())
    router.get('/items/:id', [ItemsController, 'readItem']).use(middleware.auth())
    router.put('/items/:id', [ItemsController, 'updateItem']).use(middleware.auth())
    router.delete('/items/:id', [ItemsController, 'deleteItem']).use(middleware.auth())

    /*
    | utils
    */
    router
      .post('/utils/test-email', [UtilsController, 'testEmail'])
      .use(middleware.auth({ superuser: true }))
    router.get('/utils/health-check', [UtilsController, 'healthCheck'])

    /*
    | private (test-only endpoints, local environment only)
    */
    if (env.get('ENVIRONMENT', 'local') === 'local') {
      router.post('/private/users', [PrivateController, 'createUser'])
    }

    /*
    | OpenAPI schema (contract of record, kept in openapi.json)
    */
    router.get('/openapi.json', async ({ response }) => {
      const schema = JSON.parse(fs.readFileSync(app.makePath('openapi.json'), 'utf8'))
      return response.json(schema)
    })
  })
  .prefix('/api/v1')

/*
| Interactive API docs, like FastAPI's /docs (Swagger UI over openapi.json).
*/
router.get('/docs', async ({ response }) => {
  return response.type('html').send(`<!DOCTYPE html>
<html>
<head>
  <title>${PROJECT_NAME} - Swagger UI</title>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
<div id="swagger-ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>
  SwaggerUIBundle({
    url: '/api/v1/openapi.json',
    dom_id: '#swagger-ui',
    presets: [SwaggerUIBundle.presets.apis],
    layout: 'BaseLayout',
  })
</script>
</body>
</html>`)
})

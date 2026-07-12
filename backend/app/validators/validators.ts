import vine from '@vinejs/vine'

/*
| Port of the request-body constraints of the FastAPI backend's app/models.py
| (pydantic): same field names, same length rules. Unknown properties are
| ignored, like pydantic's default behavior.
*/

const email = () => vine.string().maxLength(255).email()
const password = () => vine.string().minLength(8).maxLength(128)
const fullName = () => vine.string().maxLength(255).nullable().optional()

/** OAuth2 password form of POST /login/access-token */
export const loginValidator = vine.compile(
  vine.object({
    username: vine.string(),
    password: vine.string(),
  })
)

/** UserCreate */
export const userCreateValidator = vine.compile(
  vine.object({
    email: email(),
    password: password(),
    is_active: vine.boolean().optional(),
    is_superuser: vine.boolean().optional(),
    full_name: fullName(),
  })
)

/** UserRegister */
export const userRegisterValidator = vine.compile(
  vine.object({
    email: email(),
    password: password(),
    full_name: fullName(),
  })
)

/** UserUpdate (admin) -- all optional */
export const userUpdateValidator = vine.compile(
  vine.object({
    email: email().nullable().optional(),
    password: password().nullable().optional(),
    is_active: vine.boolean().nullable().optional(),
    is_superuser: vine.boolean().nullable().optional(),
    full_name: fullName(),
  })
)

/** UserUpdateMe */
export const userUpdateMeValidator = vine.compile(
  vine.object({
    email: email().nullable().optional(),
    full_name: fullName(),
  })
)

/** UpdatePassword */
export const updatePasswordValidator = vine.compile(
  vine.object({
    current_password: password(),
    new_password: password(),
  })
)

/** NewPassword (reset-password) */
export const newPasswordValidator = vine.compile(
  vine.object({
    token: vine.string(),
    new_password: password(),
  })
)

/** ItemCreate */
export const itemCreateValidator = vine.compile(
  vine.object({
    title: vine.string().minLength(1).maxLength(255),
    description: vine.string().maxLength(255).nullable().optional(),
  })
)

/** ItemUpdate -- all optional */
export const itemUpdateValidator = vine.compile(
  vine.object({
    title: vine.string().minLength(1).maxLength(255).nullable().optional(),
    description: vine.string().maxLength(255).nullable().optional(),
  })
)

/** PrivateUserCreate (test-only /private routes) */
export const privateUserCreateValidator = vine.compile(
  vine.object({
    email: vine.string(),
    password: vine.string(),
    full_name: vine.string(),
    is_verified: vine.boolean().optional(),
  })
)

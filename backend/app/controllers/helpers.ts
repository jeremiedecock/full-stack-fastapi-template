import type { HttpContext } from '@adonisjs/core/http'
import HttpException from '#exceptions/http_exception'
import { isUuid } from '#services/security'

/** skip/limit pagination query params, with the FastAPI defaults. */
export function pagination(request: HttpContext['request']): { skip: number; limit: number } {
  const skip = Number.parseInt(request.input('skip', '0'), 10)
  const limit = Number.parseInt(request.input('limit', '100'), 10)
  return {
    skip: Number.isFinite(skip) && skip > 0 ? skip : 0,
    limit: Number.isFinite(limit) && limit > 0 ? limit : 100,
  }
}

/**
 * FastAPI validated UUID path parameters with pydantic and answered 422 on
 * malformed values; reproduce that contract.
 */
export function uuidParam(value: string, name: string): string {
  if (!isUuid(value)) {
    throw new HttpException(422, [
      {
        type: 'uuid_parsing',
        loc: ['path', name],
        msg: 'Input should be a valid UUID',
      },
    ])
  }
  return value.toLowerCase()
}

/** pydantic's exclude_unset: only fields present in the request body count. */
export function pickProvided<T extends Record<string, unknown>>(
  body: Record<string, unknown>,
  validated: T,
  fields: (keyof T & string)[]
): Partial<T> {
  const provided: Partial<T> = {}
  for (const field of fields) {
    if (Object.hasOwn(body, field)) {
      provided[field] = validated[field]
    }
  }
  return provided
}

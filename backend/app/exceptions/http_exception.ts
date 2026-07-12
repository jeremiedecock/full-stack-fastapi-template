import { Exception } from '@adonisjs/core/exceptions'

/*
| Equivalent of FastAPI's HTTPException: carries a status code and a `detail`
| payload, rendered as {"detail": ...} by the exception handler.
*/
export default class HttpException extends Exception {
  detail: unknown

  constructor(status: number, detail: unknown) {
    super(typeof detail === 'string' ? detail : 'HTTP error', { status })
    this.detail = detail
  }
}

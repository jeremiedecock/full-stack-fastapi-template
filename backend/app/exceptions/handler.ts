import app from '@adonisjs/core/services/app'
import { HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import HttpException from '#exceptions/http_exception'

/*
| Renders errors with the same JSON shapes as the FastAPI backend, which the
| frontend relies on (see frontend/src/utils.ts handleError):
|
| - HttpException            -> {"detail": "<message>"} with its status code
| - validation errors (Vine) -> 422 {"detail": [{"loc", "msg", "type"}, ...]}
| - unknown route            -> 404 {"detail": "Not Found"}
*/
export default class HttpExceptionHandler extends ExceptionHandler {
  /**
   * In debug mode, the exception handler will display verbose errors
   * with pretty printed stack traces.
   */
  protected debug = !app.inProduction

  /**
   * The method is used for handling errors and returning
   * response to the client
   */
  async handle(error: unknown, ctx: HttpContext) {
    if (error instanceof HttpException) {
      return ctx.response.status(error.status).send({ detail: error.detail })
    }

    const code = (error as any)?.code
    if (code === 'E_VALIDATION_ERROR') {
      const messages = (error as any).messages ?? []
      return ctx.response.status(422).send({
        detail: messages.map((message: any) => ({
          type: message.rule ?? 'validation_error',
          loc: ['body', message.field],
          msg: message.message,
        })),
      })
    }

    if (code === 'E_ROUTE_NOT_FOUND') {
      return ctx.response.status(404).send({ detail: 'Not Found' })
    }

    return super.handle(error, ctx)
  }

  /**
   * The method is used to report error to the logging service or
   * the third party error monitoring service.
   *
   * @note You should not attempt to send a response from this method.
   */
  async report(error: unknown, ctx: HttpContext) {
    return super.report(error, ctx)
  }
}

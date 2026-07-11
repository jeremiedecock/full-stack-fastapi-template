// Note: the `PrivateService` is only available when generating the client
// for local environments
import { OpenAPI, PrivateService } from "../../src/client"

// Tests run under Node (not in the browser), so a relative/empty VITE_API_URL
// is unusable here: talk to the backend directly.
OpenAPI.BASE = process.env.VITE_API_URL || "http://localhost:8000"

export const createUser = async ({
  email,
  password,
}: {
  email: string
  password: string
}) => {
  return await PrivateService.createUser({
    requestBody: {
      email,
      password,
      is_verified: true,
      full_name: "Test User",
    },
  })
}

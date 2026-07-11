import { client } from "$lib/client/client.gen"

/**
 * Error thrown by the API client for non-2xx responses, mirroring the shape
 * the React frontend gets from its ApiError (status + parsed body).
 */
export class ApiError extends Error {
	status: number
	body: unknown

	constructor(status: number, body: unknown) {
		super(`API error ${status}`)
		this.name = "ApiError"
		this.status = status
		this.body = body
	}
}

client.setConfig({
	baseUrl: import.meta.env.VITE_API_URL,
	throwOnError: true,
	auth: () => localStorage.getItem("access_token") || "",
})

client.interceptors.error.use((error, response) => {
	return new ApiError(response.status, error)
})

export function extractErrorMessage(err: unknown): string {
	if (err instanceof ApiError) {
		const detail = (err.body as { detail?: unknown } | null)?.detail
		if (Array.isArray(detail) && detail.length > 0) {
			return detail[0].msg
		}
		if (typeof detail === "string" && detail) {
			return detail
		}
		return "Something went wrong."
	}
	return err instanceof Error ? err.message : "Something went wrong."
}

export const handleError = (err: unknown, showErrorToast: (msg: string) => void) => {
	showErrorToast(extractErrorMessage(err))
}

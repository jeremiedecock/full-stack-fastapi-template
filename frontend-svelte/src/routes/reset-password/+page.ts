import { redirect } from "@sveltejs/kit"
import { isLoggedIn } from "$lib/auth.svelte.js"

export const load = ({ url }: { url: URL }) => {
	if (isLoggedIn()) {
		throw redirect(302, "/")
	}
	const token = url.searchParams.get("token") ?? ""
	if (!token) {
		throw redirect(302, "/login")
	}
	return { token }
}

import { redirect } from "@sveltejs/kit"
import { isLoggedIn } from "$lib/auth.svelte.js"

export const load = () => {
	if (!isLoggedIn()) {
		throw redirect(302, "/login")
	}
}

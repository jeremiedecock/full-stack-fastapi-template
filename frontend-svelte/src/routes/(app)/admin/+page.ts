import { redirect } from "@sveltejs/kit"
import { UsersService } from "$lib/client"

export const load = async () => {
	const user = (await UsersService.readUserMe()).data
	if (!user?.is_superuser) {
		throw redirect(302, "/")
	}
}

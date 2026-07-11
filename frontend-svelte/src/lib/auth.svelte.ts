import {
	createMutation,
	createQuery,
	useQueryClient,
} from "@tanstack/svelte-query"
import { goto } from "$app/navigation"

import {
	type BodyLoginLoginAccessToken as AccessToken,
	LoginService,
	type UserPublic,
	type UserRegister,
	UsersService,
} from "$lib/client"
import { handleError } from "$lib/api"
import { showErrorToast } from "$lib/toast"

const isLoggedIn = () => {
	return localStorage.getItem("access_token") !== null
}

const logout = () => {
	localStorage.removeItem("access_token")
	goto("/login")
}

/** Mirror of the React useAuth hook. Must be called during component init. */
const useAuth = () => {
	const queryClient = useQueryClient()

	const userQuery = createQuery<UserPublic | null, Error>(() => ({
		queryKey: ["currentUser"],
		queryFn: async () => (await UsersService.readUserMe()).data ?? null,
		enabled: isLoggedIn(),
	}))

	const signUpMutation = createMutation(() => ({
		mutationFn: (data: UserRegister) =>
			UsersService.registerUser({ body: data }),
		onSuccess: () => {
			goto("/login")
		},
		onError: (err: Error) => handleError(err, showErrorToast),
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["users"] })
		},
	}))

	const login = async (data: AccessToken) => {
		const response = await LoginService.loginAccessToken({
			body: data,
		})
		localStorage.setItem("access_token", response.data!.access_token)
	}

	const loginMutation = createMutation(() => ({
		mutationFn: login,
		onSuccess: () => {
			goto("/")
		},
		onError: (err: Error) => handleError(err, showErrorToast),
	}))

	return {
		signUpMutation,
		loginMutation,
		logout,
		get user() {
			return userQuery.data
		},
	}
}

export { isLoggedIn, logout }
export default useAuth

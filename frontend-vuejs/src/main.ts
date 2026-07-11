import {
  MutationCache,
  QueryCache,
  QueryClient,
  VueQueryPlugin,
} from "@tanstack/vue-query"
import { configure } from "vee-validate"
import { createApp } from "vue"
import App from "./App.vue"
import { ApiError, OpenAPI } from "./client"
import "./composables/useTheme"
import "./index.css"
import router from "./router"

OpenAPI.BASE = import.meta.env.VITE_API_URL
OpenAPI.TOKEN = async () => {
  return localStorage.getItem("access_token") || ""
}

// Match react-hook-form's `mode: "onBlur"`: fields validate on blur/change,
// not on every keystroke.
configure({
  validateOnBlur: true,
  validateOnChange: true,
  validateOnInput: false,
  validateOnModelUpdate: false,
})

const handleApiError = (error: Error) => {
  if (error instanceof ApiError && [401, 403].includes(error.status)) {
    localStorage.removeItem("access_token")
    window.location.href = "/login"
  }
}
const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: handleApiError,
  }),
  mutationCache: new MutationCache({
    onError: handleApiError,
  }),
})

createApp(App)
  .use(router)
  .use(VueQueryPlugin, { queryClient })
  .mount("#app")

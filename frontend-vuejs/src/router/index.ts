import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router"

import { UsersService } from "@/client"
import { isLoggedIn } from "@/composables/useAuth"

declare module "vue-router" {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    guestOnly?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    component: () => import("@/pages/Login.vue"),
    meta: { guestOnly: true, title: "Log In - FastAPI Template" },
  },
  {
    path: "/signup",
    component: () => import("@/pages/Signup.vue"),
    meta: { guestOnly: true, title: "Sign Up - FastAPI Template" },
  },
  {
    path: "/recover-password",
    component: () => import("@/pages/RecoverPassword.vue"),
    meta: { guestOnly: true, title: "Recover Password - FastAPI Template" },
  },
  {
    path: "/reset-password",
    component: () => import("@/pages/ResetPassword.vue"),
    meta: { guestOnly: true, title: "Reset Password - FastAPI Template" },
    beforeEnter: (to) => {
      const token = typeof to.query.token === "string" ? to.query.token : ""
      if (!token) {
        return { path: "/login" }
      }
    },
  },
  {
    path: "/",
    component: () => import("@/layouts/MainLayout.vue"),
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        component: () => import("@/pages/Dashboard.vue"),
        meta: { title: "Dashboard - FastAPI Template" },
      },
      {
        path: "items",
        component: () => import("@/pages/Items.vue"),
        meta: { title: "Items - FastAPI Template" },
      },
      {
        path: "admin",
        component: () => import("@/pages/Admin.vue"),
        meta: { title: "Admin - FastAPI Template" },
        beforeEnter: async () => {
          const user = await UsersService.readUserMe()
          if (!user.is_superuser) {
            return { path: "/" }
          }
        },
      },
      {
        path: "settings",
        component: () => import("@/pages/Settings.vue"),
        meta: { title: "Settings - FastAPI Template" },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    component: () => import("@/components/Common/NotFound.vue"),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isLoggedIn()) {
    return { path: "/login" }
  }
  if (to.meta.guestOnly && isLoggedIn()) {
    return { path: "/" }
  }
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }
})

export default router

<script setup lang="ts">
import { useForm } from "vee-validate"
import { z } from "zod"

import type { Body_login_login_access_token as AccessToken } from "@/client"
import AuthLayout from "@/components/Common/AuthLayout.vue"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { LoadingButton } from "@/components/ui/loading-button"
import { toTypedSchema } from "@/lib/toTypedSchema"
import { PasswordInput } from "@/components/ui/password-input"
import useAuth from "@/composables/useAuth"

const formSchema = z.object({
  username: z.email(),
  password: z
    .string()
    .min(1, { message: "Password is required" })
    .min(8, { message: "Password must be at least 8 characters" }),
}) satisfies z.ZodType<AccessToken>

type FormData = z.infer<typeof formSchema>

const { loginMutation } = useAuth()

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    username: "",
    password: "",
  },
})

const onSubmit = form.handleSubmit((data) => {
  if (loginMutation.isPending.value) return
  loginMutation.mutate(data)
})
</script>

<template>
  <AuthLayout>
    <form class="flex flex-col gap-6" @submit="onSubmit">
      <div class="flex flex-col items-center gap-2 text-center">
        <h1 class="text-2xl font-bold">Login to your account</h1>
      </div>

      <div class="grid gap-4">
        <FormField v-slot="{ componentField }" name="username">
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                data-testid="email-input"
                placeholder="user@example.com"
                type="email"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage class="text-xs" />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="password">
          <FormItem>
            <div class="flex items-center">
              <FormLabel>Password</FormLabel>
              <RouterLink
                to="/recover-password"
                class="ml-auto text-sm underline-offset-4 hover:underline"
              >
                Forgot your password?
              </RouterLink>
            </div>
            <FormControl>
              <PasswordInput
                data-testid="password-input"
                placeholder="Password"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage class="text-xs" />
          </FormItem>
        </FormField>

        <LoadingButton type="submit" :loading="loginMutation.isPending.value">
          Log In
        </LoadingButton>
      </div>

      <div class="text-center text-sm">
        Don't have an account yet?
        <RouterLink to="/signup" class="underline underline-offset-4">
          Sign up
        </RouterLink>
      </div>
    </form>
  </AuthLayout>
</template>

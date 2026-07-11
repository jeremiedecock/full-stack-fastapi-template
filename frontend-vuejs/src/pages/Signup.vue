<script setup lang="ts">
import { useForm } from "vee-validate"
import { z } from "zod"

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

const formSchema = z
  .object({
    email: z.email(),
    full_name: z.string().min(1, { message: "Full Name is required" }),
    password: z
      .string()
      .min(1, { message: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters" }),
    confirm_password: z
      .string()
      .min(1, { message: "Password confirmation is required" }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "The passwords don't match",
    path: ["confirm_password"],
  })

type FormData = z.infer<typeof formSchema>

const { signUpMutation } = useAuth()

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    email: "",
    full_name: "",
    password: "",
    confirm_password: "",
  },
})

const onSubmit = form.handleSubmit((data) => {
  if (signUpMutation.isPending.value) return

  // exclude confirm_password from submission data
  const { confirm_password: _confirm_password, ...submitData } = data
  signUpMutation.mutate(submitData)
})
</script>

<template>
  <AuthLayout>
    <form class="flex flex-col gap-6" @submit="onSubmit">
      <div class="flex flex-col items-center gap-2 text-center">
        <h1 class="text-2xl font-bold">Create an account</h1>
      </div>

      <div class="grid gap-4">
        <FormField v-slot="{ componentField }" name="full_name">
          <FormItem>
            <FormLabel>Full Name</FormLabel>
            <FormControl>
              <Input
                data-testid="full-name-input"
                placeholder="User"
                type="text"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="email">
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
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="password">
          <FormItem>
            <FormLabel>Password</FormLabel>
            <FormControl>
              <PasswordInput
                data-testid="password-input"
                placeholder="Password"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <FormField v-slot="{ componentField }" name="confirm_password">
          <FormItem>
            <FormLabel>Confirm Password</FormLabel>
            <FormControl>
              <PasswordInput
                data-testid="confirm-password-input"
                placeholder="Confirm Password"
                v-bind="componentField"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>

        <LoadingButton
          type="submit"
          class="w-full"
          :loading="signUpMutation.isPending.value"
        >
          Sign Up
        </LoadingButton>
      </div>

      <div class="text-center text-sm">
        Already have an account?
        <RouterLink to="/login" class="underline underline-offset-4">
          Log in
        </RouterLink>
      </div>
    </form>
  </AuthLayout>
</template>

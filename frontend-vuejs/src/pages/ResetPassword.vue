<script setup lang="ts">
import { useMutation } from "@tanstack/vue-query"
import { useForm } from "vee-validate"
import { z } from "zod"
import { useRoute, useRouter } from "vue-router"

import { LoginService } from "@/client"
import AuthLayout from "@/components/Common/AuthLayout.vue"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { LoadingButton } from "@/components/ui/loading-button"
import { toTypedSchema } from "@/lib/toTypedSchema"
import { PasswordInput } from "@/components/ui/password-input"
import useCustomToast from "@/composables/useCustomToast"
import { handleError } from "@/utils"

const formSchema = z
  .object({
    new_password: z
      .string()
      .min(1, { message: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters" }),
    confirm_password: z
      .string()
      .min(1, { message: "Password confirmation is required" }),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "The passwords don't match",
    path: ["confirm_password"],
  })

type FormData = z.infer<typeof formSchema>

const route = useRoute()
const router = useRouter()
const token = typeof route.query.token === "string" ? route.query.token : ""
const { showSuccessToast, showErrorToast } = useCustomToast()

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    new_password: "",
    confirm_password: "",
  },
})

const mutation = useMutation({
  mutationFn: (data: { new_password: string; token: string }) =>
    LoginService.resetPassword({ requestBody: data }),
  onSuccess: () => {
    showSuccessToast("Password updated successfully")
    form.resetForm()
    router.push("/login")
  },
  onError: handleError.bind(showErrorToast),
})

const onSubmit = form.handleSubmit((data) => {
  mutation.mutate({ new_password: data.new_password, token })
})
</script>

<template>
  <AuthLayout>
    <form class="flex flex-col gap-6" @submit="onSubmit">
      <div class="flex flex-col items-center gap-2 text-center">
        <h1 class="text-2xl font-bold">Reset Password</h1>
      </div>

      <div class="grid gap-4">
        <FormField v-slot="{ componentField }" name="new_password">
          <FormItem>
            <FormLabel>New Password</FormLabel>
            <FormControl>
              <PasswordInput
                data-testid="new-password-input"
                placeholder="New Password"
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
          :loading="mutation.isPending.value"
        >
          Reset Password
        </LoadingButton>
      </div>

      <div class="text-center text-sm">
        Remember your password?
        <RouterLink to="/login" class="underline underline-offset-4">
          Log in
        </RouterLink>
      </div>
    </form>
  </AuthLayout>
</template>

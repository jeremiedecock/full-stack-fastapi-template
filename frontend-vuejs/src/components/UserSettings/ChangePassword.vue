<script setup lang="ts">
import { useMutation } from "@tanstack/vue-query"
import { useForm } from "vee-validate"
import { z } from "zod"

import { type UpdatePassword, UsersService } from "@/client"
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
    current_password: z
      .string()
      .min(1, { message: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters" }),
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

const { showSuccessToast, showErrorToast } = useCustomToast()

// The React version validates this form only on submit (mode: "onSubmit")
const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  validateOnMount: false,
  initialValues: {
    current_password: "",
    new_password: "",
    confirm_password: "",
  },
})

const mutation = useMutation({
  mutationFn: (data: UpdatePassword) =>
    UsersService.updatePasswordMe({ requestBody: data }),
  onSuccess: () => {
    showSuccessToast("Password updated successfully")
    form.resetForm()
  },
  onError: handleError.bind(showErrorToast),
})

const onSubmit = form.handleSubmit((data) => {
  mutation.mutate(data)
})
</script>

<template>
  <div class="max-w-md">
    <h3 class="text-lg font-semibold py-4">Change Password</h3>
    <form class="flex flex-col gap-4" @submit="onSubmit">
      <FormField
        v-slot="{ componentField, meta }"
        name="current_password"
        :validate-on-blur="false"
      >
        <FormItem>
          <FormLabel>Current Password</FormLabel>
          <FormControl>
            <PasswordInput
              data-testid="current-password-input"
              placeholder="••••••••"
              :aria-invalid="meta.touched && !meta.valid"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-slot="{ componentField, meta }"
        name="new_password"
        :validate-on-blur="false"
      >
        <FormItem>
          <FormLabel>New Password</FormLabel>
          <FormControl>
            <PasswordInput
              data-testid="new-password-input"
              placeholder="••••••••"
              :aria-invalid="meta.touched && !meta.valid"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <FormField
        v-slot="{ componentField, meta }"
        name="confirm_password"
        :validate-on-blur="false"
      >
        <FormItem>
          <FormLabel>Confirm Password</FormLabel>
          <FormControl>
            <PasswordInput
              data-testid="confirm-password-input"
              placeholder="••••••••"
              :aria-invalid="meta.touched && !meta.valid"
              v-bind="componentField"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <LoadingButton
        type="submit"
        :loading="mutation.isPending.value"
        class="self-start"
      >
        Update Password
      </LoadingButton>
    </form>
  </div>
</template>

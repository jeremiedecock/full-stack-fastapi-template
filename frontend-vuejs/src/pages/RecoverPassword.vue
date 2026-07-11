<script setup lang="ts">
import { useMutation } from "@tanstack/vue-query"
import { useForm } from "vee-validate"
import { z } from "zod"

import { LoginService } from "@/client"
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
import useCustomToast from "@/composables/useCustomToast"
import { handleError } from "@/utils"

const formSchema = z.object({
  email: z.email(),
})

type FormData = z.infer<typeof formSchema>

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    email: "",
  },
})
const { showSuccessToast, showErrorToast } = useCustomToast()

const recoverPassword = async (data: FormData) => {
  await LoginService.recoverPassword({
    email: data.email,
  })
}

const mutation = useMutation({
  mutationFn: recoverPassword,
  onSuccess: () => {
    showSuccessToast("Password recovery email sent successfully")
    form.resetForm()
  },
  onError: handleError.bind(showErrorToast),
})

const onSubmit = form.handleSubmit((data) => {
  if (mutation.isPending.value) return
  mutation.mutate(data)
})
</script>

<template>
  <AuthLayout>
    <form class="flex flex-col gap-6" @submit="onSubmit">
      <div class="flex flex-col items-center gap-2 text-center">
        <h1 class="text-2xl font-bold">Password Recovery</h1>
      </div>

      <div class="grid gap-4">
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

        <LoadingButton
          type="submit"
          class="w-full"
          :loading="mutation.isPending.value"
        >
          Continue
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

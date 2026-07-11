<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { useForm } from "vee-validate"
import { ref } from "vue"
import { z } from "zod"

import { UsersService, type UserUpdateMe } from "@/client"
import { Button } from "@/components/ui/button"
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
import useAuth from "@/composables/useAuth"
import useCustomToast from "@/composables/useCustomToast"
import { cn } from "@/lib/utils"
import { handleError } from "@/utils"

const formSchema = z.object({
  full_name: z.string().max(30).optional(),
  email: z.email({ message: "Invalid email address" }),
})

type FormData = z.infer<typeof formSchema>

const queryClient = useQueryClient()
const { showSuccessToast, showErrorToast } = useCustomToast()
const editMode = ref(false)
const { user: currentUser } = useAuth()

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    full_name: currentUser.value?.full_name ?? undefined,
    email: currentUser.value?.email,
  },
})

const toggleEditMode = () => {
  editMode.value = !editMode.value
}

const mutation = useMutation({
  mutationFn: (data: UserUpdateMe) =>
    UsersService.updateUserMe({ requestBody: data }),
  onSuccess: () => {
    showSuccessToast("User updated successfully")
    toggleEditMode()
  },
  onError: handleError.bind(showErrorToast),
  onSettled: () => {
    queryClient.invalidateQueries()
  },
})

const onSubmit = form.handleSubmit((data) => {
  const updateData: UserUpdateMe = {}

  // only include fields that have changed
  if (data.full_name !== currentUser.value?.full_name) {
    updateData.full_name = data.full_name
  }
  if (data.email !== currentUser.value?.email) {
    updateData.email = data.email
  }

  mutation.mutate(updateData)
})

const onCancel = () => {
  form.resetForm()
  toggleEditMode()
}
</script>

<template>
  <div class="max-w-md">
    <h3 class="text-lg font-semibold py-4">User Information</h3>
    <form class="flex flex-col gap-4" @submit="onSubmit">
      <FormField v-slot="{ componentField, value }" name="full_name">
        <FormItem v-if="editMode">
          <FormLabel>Full name</FormLabel>
          <FormControl>
            <Input type="text" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
        <FormItem v-else>
          <FormLabel>Full name</FormLabel>
          <p
            :class="
              cn('py-2 truncate max-w-sm', !value && 'text-muted-foreground')
            "
          >
            {{ value || "N/A" }}
          </p>
        </FormItem>
      </FormField>

      <FormField v-slot="{ componentField, value }" name="email">
        <FormItem v-if="editMode">
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input type="email" v-bind="componentField" />
          </FormControl>
          <FormMessage />
        </FormItem>
        <FormItem v-else>
          <FormLabel>Email</FormLabel>
          <p class="py-2 truncate max-w-sm">{{ value }}</p>
        </FormItem>
      </FormField>

      <div class="flex gap-3">
        <template v-if="editMode">
          <LoadingButton
            type="submit"
            :loading="mutation.isPending.value"
            :disabled="!form.meta.value.dirty"
          >
            Save
          </LoadingButton>
          <Button
            type="button"
            variant="outline"
            :disabled="mutation.isPending.value"
            @click="onCancel"
          >
            Cancel
          </Button>
        </template>
        <Button v-else type="button" @click="toggleEditMode">
          Edit
        </Button>
      </div>
    </form>
  </div>
</template>

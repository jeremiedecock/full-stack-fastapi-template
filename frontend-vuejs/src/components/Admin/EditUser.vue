<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { Pencil } from "lucide-vue-next"
import { useForm } from "vee-validate"
import { ref } from "vue"
import { z } from "zod"

import { type UserPublic, UsersService } from "@/client"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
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

const formSchema = z
  .object({
    email: z.email({ message: "Invalid email address" }),
    full_name: z.string().optional(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .optional()
      .or(z.literal("")),
    confirm_password: z.string().optional(),
    is_superuser: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine(
    (data) => !data.password || data.password === data.confirm_password,
    {
      message: "The passwords don't match",
      path: ["confirm_password"],
    },
  )

type FormData = z.infer<typeof formSchema>

const props = defineProps<{
  user: UserPublic
}>()

const emit = defineEmits<{
  success: []
}>()

const isOpen = ref(false)
const queryClient = useQueryClient()
const { showSuccessToast, showErrorToast } = useCustomToast()

const form = useForm<FormData>({
  validationSchema: toTypedSchema(formSchema),
  initialValues: {
    email: props.user.email,
    full_name: props.user.full_name ?? undefined,
    is_superuser: props.user.is_superuser,
    is_active: props.user.is_active,
  },
})

const mutation = useMutation({
  mutationFn: (data: FormData) =>
    UsersService.updateUser({ userId: props.user.id, requestBody: data }),
  onSuccess: () => {
    showSuccessToast("User updated successfully")
    isOpen.value = false
    emit("success")
  },
  onError: handleError.bind(showErrorToast),
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["users"] })
  },
})

const onSubmit = form.handleSubmit((data) => {
  // exclude confirm_password from submission data and remove password if empty
  const { confirm_password: _, ...submitData } = data
  if (!submitData.password) {
    delete submitData.password
  }
  mutation.mutate(submitData)
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DropdownMenuItem
      @select.prevent
      @click="isOpen = true"
    >
      <Pencil />
      Edit User
    </DropdownMenuItem>
    <DialogContent class="sm:max-w-md">
      <form @submit="onSubmit">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update the user details below.
          </DialogDescription>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <FormField v-slot="{ componentField }" name="email">
            <FormItem>
              <FormLabel>
                Email <span class="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Email"
                  type="email"
                  v-bind="componentField"
                  required
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="full_name">
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="Full name"
                  type="text"
                  v-bind="componentField"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="password">
            <FormItem>
              <FormLabel>Set Password</FormLabel>
              <FormControl>
                <Input
                  placeholder="Password"
                  type="password"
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
                <Input
                  placeholder="Password"
                  type="password"
                  v-bind="componentField"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ value, handleChange }" name="is_superuser">
            <FormItem class="flex items-center gap-3 space-y-0">
              <FormControl>
                <Checkbox
                  :model-value="value"
                  @update:model-value="handleChange"
                />
              </FormControl>
              <FormLabel class="font-normal">Is superuser?</FormLabel>
            </FormItem>
          </FormField>

          <FormField v-slot="{ value, handleChange }" name="is_active">
            <FormItem class="flex items-center gap-3 space-y-0">
              <FormControl>
                <Checkbox
                  :model-value="value"
                  @update:model-value="handleChange"
                />
              </FormControl>
              <FormLabel class="font-normal">Is active?</FormLabel>
            </FormItem>
          </FormField>
        </div>

        <DialogFooter>
          <DialogClose as-child>
            <Button variant="outline" :disabled="mutation.isPending.value">
              Cancel
            </Button>
          </DialogClose>
          <LoadingButton type="submit" :loading="mutation.isPending.value">
            Save
          </LoadingButton>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

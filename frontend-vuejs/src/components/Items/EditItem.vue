<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { Pencil } from "lucide-vue-next"
import { useForm } from "vee-validate"
import { ref } from "vue"
import { z } from "zod"

import { type ItemPublic, ItemsService } from "@/client"
import { Button } from "@/components/ui/button"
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

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

const props = defineProps<{
  item: ItemPublic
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
    title: props.item.title,
    description: props.item.description ?? undefined,
  },
})

const mutation = useMutation({
  mutationFn: (data: FormData) =>
    ItemsService.updateItem({ id: props.item.id, requestBody: data }),
  onSuccess: () => {
    showSuccessToast("Item updated successfully")
    isOpen.value = false
    emit("success")
  },
  onError: handleError.bind(showErrorToast),
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["items"] })
  },
})

const onSubmit = form.handleSubmit((data) => {
  mutation.mutate(data)
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DropdownMenuItem
      @select.prevent
      @click="isOpen = true"
    >
      <Pencil />
      Edit Item
    </DropdownMenuItem>
    <DialogContent class="sm:max-w-md">
      <form @submit="onSubmit">
        <DialogHeader>
          <DialogTitle>Edit Item</DialogTitle>
          <DialogDescription>
            Update the item details below.
          </DialogDescription>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <FormField v-slot="{ componentField }" name="title">
            <FormItem>
              <FormLabel>
                Title <span class="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Title"
                  type="text"
                  v-bind="componentField"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          </FormField>

          <FormField v-slot="{ componentField }" name="description">
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input
                  placeholder="Description"
                  type="text"
                  v-bind="componentField"
                />
              </FormControl>
              <FormMessage />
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

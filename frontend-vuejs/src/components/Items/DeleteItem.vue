<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { Trash2 } from "lucide-vue-next"
import { ref } from "vue"

import { ItemsService } from "@/client"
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
import { LoadingButton } from "@/components/ui/loading-button"
import useCustomToast from "@/composables/useCustomToast"
import { handleError } from "@/utils"

const props = defineProps<{
  id: string
}>()

const emit = defineEmits<{
  success: []
}>()

const isOpen = ref(false)
const queryClient = useQueryClient()
const { showSuccessToast, showErrorToast } = useCustomToast()

const deleteItem = async (id: string) => {
  await ItemsService.deleteItem({ id: id })
}

const mutation = useMutation({
  mutationFn: deleteItem,
  onSuccess: () => {
    showSuccessToast("The item was deleted successfully")
    isOpen.value = false
    emit("success")
  },
  onError: handleError.bind(showErrorToast),
  onSettled: () => {
    queryClient.invalidateQueries()
  },
})

const onSubmit = () => {
  mutation.mutate(props.id)
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DropdownMenuItem
      variant="destructive"
      @select.prevent
      @click="isOpen = true"
    >
      <Trash2 />
      Delete Item
    </DropdownMenuItem>
    <DialogContent class="sm:max-w-md">
      <form @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>Delete Item</DialogTitle>
          <DialogDescription>
            This item will be permanently deleted. Are you sure? You will not
            be able to undo this action.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter class="mt-4">
          <DialogClose as-child>
            <Button variant="outline" :disabled="mutation.isPending.value">
              Cancel
            </Button>
          </DialogClose>
          <LoadingButton
            variant="destructive"
            type="submit"
            :loading="mutation.isPending.value"
          >
            Delete
          </LoadingButton>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"
import { Trash2 } from "lucide-vue-next"
import { ref } from "vue"

import { UsersService } from "@/client"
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

const deleteUser = async (id: string) => {
  await UsersService.deleteUser({ userId: id })
}

const mutation = useMutation({
  mutationFn: deleteUser,
  onSuccess: () => {
    showSuccessToast("The user was deleted successfully")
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
      Delete User
    </DropdownMenuItem>
    <DialogContent class="sm:max-w-md">
      <form @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>Delete User</DialogTitle>
          <DialogDescription>
            All items associated with this user will also be
            <strong>permanently deleted.</strong> Are you sure? You will not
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

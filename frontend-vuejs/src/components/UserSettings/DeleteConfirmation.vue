<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query"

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
  DialogTrigger,
} from "@/components/ui/dialog"
import { LoadingButton } from "@/components/ui/loading-button"
import useAuth from "@/composables/useAuth"
import useCustomToast from "@/composables/useCustomToast"
import { handleError } from "@/utils"

const queryClient = useQueryClient()
const { showSuccessToast, showErrorToast } = useCustomToast()
const { logout } = useAuth()

const mutation = useMutation({
  mutationFn: () => UsersService.deleteUserMe(),
  onSuccess: () => {
    showSuccessToast("Your account has been successfully deleted")
    logout()
  },
  onError: handleError.bind(showErrorToast),
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["currentUser"] })
  },
})

const onSubmit = () => {
  mutation.mutate()
}
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button variant="destructive" class="mt-3">
        Delete Account
      </Button>
    </DialogTrigger>
    <DialogContent>
      <form @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>Confirmation Required</DialogTitle>
          <DialogDescription>
            All your account data will be
            <strong>permanently deleted.</strong> If you are sure, please
            click <strong>"Confirm"</strong> to proceed. This action cannot be
            undone.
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

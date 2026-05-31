import { toast } from "svelte-sonner"

export function showSuccessToast(description: string) {
  toast.success("Success!", { description })
}

export function showErrorToast(description: string) {
  toast.error("Something went wrong!", { description })
}

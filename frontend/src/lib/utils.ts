import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { ApiError } from "@/client"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}

export const handleError = function (
  this: (msg: string) => void,
  err: ApiError,
) {
  const errDetail = (err.body as any)?.detail
  let errorMessage: string
  if (Array.isArray(errDetail) && errDetail.length > 0) {
    errorMessage = errDetail[0].msg
  } else {
    errorMessage = errDetail || "Something went wrong."
  }
  this(errorMessage)
}

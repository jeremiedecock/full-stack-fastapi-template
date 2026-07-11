// Vue port of https://usehooks-ts.com/react-hook/use-copy-to-clipboard
import { type Ref, ref } from "vue"

type CopiedValue = string | null

type CopyFn = (text: string) => Promise<boolean>

export function useCopyToClipboard(): [Ref<CopiedValue>, CopyFn] {
  const copiedText = ref<CopiedValue>(null)

  const copy: CopyFn = async (text) => {
    if (!navigator?.clipboard) {
      console.warn("Clipboard not supported")
      return false
    }

    try {
      await navigator.clipboard.writeText(text)
      copiedText.value = text

      setTimeout(() => {
        copiedText.value = null
      }, 2000)

      return true
    } catch (error) {
      console.warn("Copy failed", error)
      copiedText.value = null
      return false
    }
  }

  return [copiedText, copy]
}

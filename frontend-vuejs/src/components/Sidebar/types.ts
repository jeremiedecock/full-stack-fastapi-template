import type { FunctionalComponent } from "vue"

export type Item = {
  icon: FunctionalComponent | object
  title: string
  path: string
}

import type { ColumnDef } from "@tanstack/vue-table"
import { h } from "vue"

import type { ItemPublic } from "@/client"
import { cn } from "@/lib/utils"
import CopyId from "./CopyId.vue"
import ItemActionsMenu from "./ItemActionsMenu.vue"

export const columns: ColumnDef<ItemPublic>[] = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => h(CopyId, { id: row.original.id }),
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) =>
      h("span", { class: "font-medium" }, row.original.title),
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.original.description
      return h(
        "span",
        {
          class: cn(
            "max-w-xs truncate block text-muted-foreground",
            !description && "italic",
          ),
        },
        description || "No description",
      )
    },
  },
  {
    id: "actions",
    header: () => h("span", { class: "sr-only" }, "Actions"),
    cell: ({ row }) =>
      h("div", { class: "flex justify-end" }, [
        h(ItemActionsMenu, { item: row.original }),
      ]),
  },
]

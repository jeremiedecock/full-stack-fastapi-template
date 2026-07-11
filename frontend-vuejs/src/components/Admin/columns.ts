import type { ColumnDef } from "@tanstack/vue-table"
import { h } from "vue"

import type { UserPublic } from "@/client"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import UserActionsMenu from "./UserActionsMenu.vue"

export type UserTableData = UserPublic & {
  isCurrentUser: boolean
}

export const columns: ColumnDef<UserTableData>[] = [
  {
    accessorKey: "full_name",
    header: "Full Name",
    cell: ({ row }) => {
      const fullName = row.original.full_name
      return h("div", { class: "flex items-center gap-2" }, [
        h(
          "span",
          {
            class: cn("font-medium", !fullName && "text-muted-foreground"),
          },
          fullName || "N/A",
        ),
        ...(row.original.isCurrentUser
          ? [
              h(
                Badge,
                { variant: "outline", class: "text-xs" },
                () => "You",
              ),
            ]
          : []),
      ])
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) =>
      h("span", { class: "text-muted-foreground" }, row.original.email),
  },
  {
    accessorKey: "is_superuser",
    header: "Role",
    cell: ({ row }) =>
      h(
        Badge,
        { variant: row.original.is_superuser ? "default" : "secondary" },
        () => (row.original.is_superuser ? "Superuser" : "User"),
      ),
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) =>
      h("div", { class: "flex items-center gap-2" }, [
        h("span", {
          class: cn(
            "size-2 rounded-full",
            row.original.is_active ? "bg-green-500" : "bg-gray-400",
          ),
        }),
        h(
          "span",
          { class: row.original.is_active ? "" : "text-muted-foreground" },
          row.original.is_active ? "Active" : "Inactive",
        ),
      ]),
  },
  {
    id: "actions",
    header: () => h("span", { class: "sr-only" }, "Actions"),
    cell: ({ row }) =>
      h("div", { class: "flex justify-end" }, [
        h(UserActionsMenu, { user: row.original }),
      ]),
  },
]

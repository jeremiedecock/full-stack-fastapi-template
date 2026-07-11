<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Full Name</TableHead>
        <TableHead>Email</TableHead>
        <TableHead>Role</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>
          <span class="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="index in 5" :key="index">
        <TableCell>
          <Skeleton class="h-4 w-32" />
        </TableCell>
        <TableCell>
          <Skeleton class="h-4 w-40" />
        </TableCell>
        <TableCell>
          <Skeleton class="h-5 w-20 rounded-full" />
        </TableCell>
        <TableCell>
          <div class="flex items-center gap-2">
            <Skeleton class="size-2 rounded-full" />
            <Skeleton class="h-4 w-12" />
          </div>
        </TableCell>
        <TableCell>
          <div class="flex justify-end">
            <Skeleton class="size-8 rounded-md" />
          </div>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>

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
        <TableHead>ID</TableHead>
        <TableHead>Title</TableHead>
        <TableHead>Description</TableHead>
        <TableHead>
          <span class="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="index in 5" :key="index">
        <TableCell>
          <Skeleton class="h-4 w-64 font-mono" />
        </TableCell>
        <TableCell>
          <Skeleton class="h-4 w-32" />
        </TableCell>
        <TableCell>
          <Skeleton class="h-4 w-48" />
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

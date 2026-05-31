<script lang="ts">
  import Skeleton from "@/lib/components/ui/skeleton.svelte"
</script>

<div class="rounded-md border">
  <table class="w-full text-sm">
    <thead class="[&_tr]:border-b">
      <tr class="border-b">
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">ID</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Title</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Description</th>
        <th class="h-10 px-4"><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      {#each Array(5) as _, i}
        <tr class="border-b">
          <td class="p-4"><Skeleton class="h-4 w-64 font-mono" /></td>
          <td class="p-4"><Skeleton class="h-4 w-32" /></td>
          <td class="p-4"><Skeleton class="h-4 w-48" /></td>
          <td class="p-4"><Skeleton class="h-4 w-8" /></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

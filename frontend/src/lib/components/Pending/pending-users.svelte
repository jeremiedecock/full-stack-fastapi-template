<script lang="ts">
  import Skeleton from "@/lib/components/ui/skeleton.svelte"
</script>

<div class="rounded-md border">
  <table class="w-full text-sm">
    <thead class="[&_tr]:border-b">
      <tr class="border-b">
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Full Name</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Email</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Role</th>
        <th class="h-10 px-4 text-left font-medium text-muted-foreground">Status</th>
        <th class="h-10 px-4"><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      {#each Array(5) as _, i}
        <tr class="border-b">
          <td class="p-4"><Skeleton class="h-4 w-32" /></td>
          <td class="p-4"><Skeleton class="h-4 w-48" /></td>
          <td class="p-4"><Skeleton class="h-4 w-20" /></td>
          <td class="p-4"><Skeleton class="h-4 w-16" /></td>
          <td class="p-4"><Skeleton class="h-4 w-8" /></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

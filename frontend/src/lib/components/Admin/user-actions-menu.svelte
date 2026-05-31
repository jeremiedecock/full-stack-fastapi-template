<script lang="ts">
  import { EllipsisVertical } from "lucide-svelte"
  import type { UserPublic } from "@/client"
  import Button from "@/lib/components/ui/button.svelte"
  import EditUser from "./edit-user.svelte"
  import DeleteUser from "./delete-user.svelte"

  type Props = { user: UserPublic; currentUserId?: string }
  let { user, currentUserId }: Props = $props()

  let open = $state(false)
</script>

{#if user.id !== currentUserId}
  <div class="relative">
    <Button variant="ghost" size="icon" onclick={() => (open = !open)}>
      <EllipsisVertical class="size-4" />
    </Button>

    {#if open}
      <div
        class="fixed inset-0 z-40"
        role="button"
        tabindex="-1"
        onclick={() => (open = false)}
        onkeydown={() => {}}
      ></div>
      <div
        class="absolute right-0 z-50 mt-1 w-40 rounded-md border bg-popover p-1 shadow-md"
      >
        <EditUser {user} onSuccess={() => (open = false)} />
        <DeleteUser id={user.id} onSuccess={() => (open = false)} />
      </div>
    {/if}
  </div>
{/if}

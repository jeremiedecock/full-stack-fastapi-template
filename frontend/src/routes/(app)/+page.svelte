<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query"
  import { UsersService } from "@/client"

  const userQuery = createQuery({
    queryKey: ["currentUser"],
    queryFn: () => UsersService.readUserMe(),
    enabled: () =>
      typeof localStorage !== "undefined" &&
      localStorage.getItem("access_token") !== null,
  })
</script>

<svelte:head><title>Dashboard - FastAPI Template</title></svelte:head>

<div>
  <h1 class="text-2xl truncate max-w-sm">
    Hi, {$userQuery.data?.full_name || $userQuery.data?.email} 👋
  </h1>
  <p class="text-muted-foreground">
    Welcome back, nice to see you again!!!
  </p>
</div>

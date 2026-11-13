<script lang="ts">
  import NavBar from '#lib/components/NavBar.svelte';
  import { afterNavigate } from '$app/navigation';
  import './layout.css';

  let { children } = $props();

  afterNavigate(async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration?.update();
    }
  });
</script>

<div class="flex h-full flex-col overflow-hidden">
  <NavBar />

  <div class="order-first flex min-h-0 flex-1 flex-col md:order-0">
    {@render children()}
  </div>
</div>

<style>
  :global(body),
  :global(html) {
    height: 100%;
    padding-bottom: env(safe-area-inset-bottom);
    padding-top: env(safe-area-inset-top);
  }
</style>

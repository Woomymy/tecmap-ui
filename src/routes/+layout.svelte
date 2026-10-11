<script lang="ts">
  import NavBar from '$lib/components/NavBar.svelte';
  import './layout.css';

  let { children } = $props();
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

<script lang="ts">
  import Header from '$lib/components/Header.svelte';
  import './layout.css';

  let { children } = $props();
</script>

<div class="flex h-screen flex-col overflow-hidden">
  <Header />

  <div class="order-first flex min-h-0 flex-1 flex-col md:order-0">
    {@render children()}
  </div>
</div>

<style>
  :global(body),
  :global(html) {
    height: 100%;
  }
</style>

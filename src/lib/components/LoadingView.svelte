<script>
  import Header from './Header.svelte';
</script>

<div class="fg-fg absolute z-10 h-full w-full bg-bg">
  <Header />
  <div class="flex h-screen flex-row items-center justify-center">
    <h1 class="text-6xl">
      Chargement
      <span class="inline-flex animate-bounce text-amber-500">.</span>
      <span class="inline-flex animate-bounce text-amber-400 [animation-delay:-0.15s]">.</span>
      <span class="inline-flex animate-bounce text-amber-300 [animation-delay:-0.3s]">.</span>
    </h1>
  </div>
</div>

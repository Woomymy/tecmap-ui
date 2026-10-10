<script lang="ts">
  import logo from '$lib/assets/logo-text.svg';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  const path = $derived(page.url.pathname);

  let { children = null } = $props();
</script>

<header class="z-20 flex flex-row items-center gap-3 bg-accent p-2 text-on-accent">
  <img src={logo} class="hidden h-10 md:block" alt="Tecmap logo" />
  <ul class="flex flex-row gap-2">
    <li
      class="rounded border border-s-on-accent p-1
            {path === resolve('/').toString() ? 'bg-on-accent text-accent' : ''}"
    >
      <a href={resolve('/')}>Accueil</a>
    </li>
    <li
      class="rounded border border-s-on-accent p-1
            {path === resolve('/map').toString() ? 'bg-on-accent text-accent' : ''}"
    >
      <a href={resolve('/map')}>Carte</a>
    </li>
  </ul>

  {#if children}
    <div class="ml-auto">
      {@render children()}
    </div>
  {/if}
</header>

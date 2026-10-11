<script lang="ts">
  import logo from '$lib/assets/logo-text.svg';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { MediaQuery } from 'svelte/reactivity';
  import { House, Map } from '@lucide/svelte';
  const path = $derived(page.url.pathname);

  const isDesktop = new MediaQuery('width >= 48rem');

  let { children = null } = $props();
</script>

{#if isDesktop.current}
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
{:else}
  <header class="z-20 flex flex-row items-center bg-bg-surface p-2 text-accent">
    <ul class="flex w-full flex-row justify-around gap-2">
      <li class="flex cursor-pointer flex-col items-center">
        <a class="flex flex-col items-center" href={resolve('/')}>
          <span class="rounded-2xl border border-accent/20 bg-accent/10 px-3 py-1">
            <House size={16} />
          </span>
          Home
        </a>
      </li>
      <li class="flex cursor-pointer flex-col items-center">
        <a class="flex flex-col items-center" href={resolve('/map')}>
          <span class="rounded-2xl border border-accent/20 bg-accent/10 px-3 py-1">
            <Map size={16} />
          </span>
          Carte
        </a>
      </li>
    </ul>
  </header>
{/if}

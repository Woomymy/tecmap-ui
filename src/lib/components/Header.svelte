<script lang="ts">
	import { page } from '$app/state';
	const path = $derived(page.url.pathname);

    let { children = null } = $props();
</script>

<header class="flex flex-row items-baseline gap-3 bg-amber-300 text-black p-2">
	<h1><u><b>TEC</b>Map</u></h1>
	<ul class="flex flex-row gap-2">
		<li
			class="rounded border border-s-black p-1
            {path === '/' ? 'bg-black text-amber-300' : ''}"
	    >
			<a href="/">Accueil</a>
		</li>
		<li
			class="rounded border border-s-black p-1
            {path === '/map' ? 'bg-black text-amber-300' : ''}"
		>
			<a href="/map">Carte</a>
		</li>
	</ul>

    {#if children}
        <div class="ml-auto">
            {@render children()}
        </div>
    {/if}
</header>

<script lang="ts">
	import { page } from '$app/state';
	const path = $derived(page.url.pathname);

    let { children = null } = $props();
</script>

<header class="flex flex-row items-baseline gap-3 bg-(--accent) text-(--on-accent) p-2">
	<h1><u><b>TEC</b>Map</u></h1>
	<ul class="flex flex-row gap-2">
		<li
			class="rounded border border-s-black p-1
            {path === '/' ? 'bg-(--on-accent) text-(--accent)' : ''}"
	    >
			<a href="/">Accueil</a>
		</li>
		<li
			class="rounded border border-s-black p-1
            {path === '/map' ? 'bg-(--on-accent) text-(--accent)' : ''}"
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

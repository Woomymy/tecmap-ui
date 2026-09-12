<script lang="ts">
	import './layout.css';
	import Header from '$lib/Header.svelte';
	export const prerender = true;
	export const ssr = false;
	
	let { children } = $props();
</script>

<Header />
{@render children()}

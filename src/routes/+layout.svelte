<script lang="ts">
	import './layout.css';
	export const prerender = true;
	export const ssr = false;
	
	let { children } = $props();
</script>

{@render children()}

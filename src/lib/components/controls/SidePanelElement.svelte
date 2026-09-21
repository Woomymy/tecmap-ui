<script lang="ts">
	import type { MapState } from '$lib/state/MapState.svelte';

	interface Props {
		mapState: MapState;
	}

	let { mapState }: Props = $props();
	function onclick() {
		mapState.showSidePanel = !mapState.showSidePanel
	}
</script>

<button
	class="h-7.25 w-7.25 self-center rounded bg-bg text-center text-fg shadow-2xl border-gray-300 dark:border-gray-700 border-2 hover:bg-accent hover:text-on-accent"
    title="Open the side menu"
    aria-label="Open the side menu"
	{onclick}>{mapState.showSidePanel ? '>' : '<'}
</button>

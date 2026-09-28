<script lang="ts">
  import type { MapState } from '$lib/state/MapState.svelte';
  import { ChevronDown, ChevronUp } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
  }

  let { mapState }: Props = $props();

  function onclick() {
    mapState.showSidePanel = !mapState.showSidePanel;
  }
</script>

<button
  class="h-7.25w-7.25 self-center rounded border-2 border-gray-300 bg-bg text-center text-fg shadow-2xl
		hover:bg-accent hover:text-on-accent
		md:-rotate-90 dark:border-gray-700"
  title="Open the side menu"
  aria-label="Open the side menu"
  {onclick}
>
  <!-- On large screens, the icon is rotated to match right/left sidebar -->
  {#if mapState.showSidePanel}
    <ChevronDown />
  {:else}
    <ChevronUp />
  {/if}
</button>

<style></style>

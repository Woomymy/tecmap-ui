<script lang="ts">
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
  }

  let { mapState }: Props = $props();
</script>

<div class="flex items-center rounded bg-bg text-fg shadow-2xl">
  <button
    class="cursor-pointer rounded-l border-2 border-bg-surface-border bg-bg-surface p-1"
    disabled={!mapState.appParams.canBack}
    title="Go back"
    aria-label="Go back"
    onclick={() => {
      mapState.appParams.back();
    }}
  >
    <ChevronLeft />
  </button>
  <button
    class="cursor-pointer rounded-r border-2 border-bg-surface-border bg-bg-surface p-1"
    disabled={!mapState.appParams.canForward}
    title="Go forward"
    aria-label="Go forward"
    onclick={() => {
      mapState.appParams.forward();
    }}
  >
    <ChevronRight />
  </button>
</div>

<style></style>

<script lang="ts">
  import { formatTime, getDelayClasses } from '#lib/gtfs_util.js';
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import { Clock, Maximize, X } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
    expandParent: () => void;
  }

  let { mapState, expandParent }: Props = $props();
  let selectedStop = $derived(mapState.selectedStop);
  let nextVisit = $derived(selectedStop?.next_busses?.at(0));
</script>

{#if selectedStop}
  <div class="grid grid-cols-[5fr_1fr] gap-2 p-0 text-sm">
    <div class="flex flex-col gap-1 rounded border border-bg-surface-border bg-bg-surface p-2">
      <p>{selectedStop.details.name}</p>
      {#if nextVisit}
        <p class="inline-flex items-center gap-1 font-bold">
          <Clock size={14} /> Prochain passage:
        </p>
        <p>
          {const classes = $derived(
            getDelayClasses(nextVisit.real_time, nextVisit.departure_delay, true)
          )}
          <span class={`${classes === 'bg-bus-no-data' ? 'bg-fg' : classes} rounded p-0.5 text-bg`}
            >{formatTime(nextVisit.departure_time)}</span
          >
          <span
            class="rounded p-0.5 text-right text-black"
            style={'background-color: #' +
              nextVisit.route_color +
              '; color: #' +
              nextVisit.route_text_color}
          >
            {nextVisit.route_short_name}
          </span>
          {nextVisit.trip_last_stop_name}
        </p>
      {/if}
    </div>
    <div class="flex flex-col gap-2">
      <button
        class="flex w-full grow cursor-pointer items-center justify-center rounded border border-bg-surface-border bg-bg-surface py-1"
        onclick={() => {
          expandParent();
        }}
      >
        <Maximize />
      </button>
      <button
        class="flex w-full grow cursor-pointer items-center justify-center rounded border border-bg-surface-border bg-bg-surface py-1"
        onclick={() => {
          mapState.appParams.selectVehicle(null);
        }}
      >
        <X />
      </button>
    </div>
  </div>
{/if}

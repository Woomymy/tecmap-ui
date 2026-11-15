<script lang="ts">
  import { formatTime, getDelayClasses } from '#lib/gtfs_util.js';
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import { Maximize, X } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
    expandParent: () => void;
  }

  let { mapState, expandParent }: Props = $props();

  let selectedVehicle = $derived(mapState.selectedVehicle);

  const lastStop = $derived(selectedVehicle?.stops_data.at(-1));
  const currentStop = $derived(selectedVehicle?.props.next_stop ?? 0);
  const nextStop = $derived(
    selectedVehicle?.stops_data.at(Math.min(currentStop, lastStop?.stop_sequence ?? Infinity))
  );
  const passedStops = $derived(selectedVehicle?.stops_data.slice(0, currentStop));
  const nextStops = $derived(selectedVehicle?.stops_data.slice(currentStop));

  const delayClass = $derived(
    nextStop && getDelayClasses(nextStop.real_time, nextStop.departure_delay, true)
  );
</script>

{#if selectedVehicle && nextStop}
  <div class="grid grid-cols-[5fr_1fr] gap-2 p-0 text-sm">
    <div class="flex flex-col gap-2">
      <div class="flex flex-col gap-1 rounded border border-bg-surface-border bg-bg-surface p-2">
        <p>
          <span
            class="rounded p-0.5 text-right text-black"
            style={'background-color: #' +
              selectedVehicle.props.route_color +
              '; color: #' +
              selectedVehicle.props.route_text_color}
          >
            {selectedVehicle.props.route_short_name}
          </span>
          {lastStop?.stop_info.name}
        </p>

        <p>
          <span class={`${delayClass} rounded p-0.5 text-bg`}
            >{formatTime(nextStop.departure_time)}</span
          >
          {nextStop?.stop_info.name}
        </p>
      </div>
      <p class="inline-flex h-px items-center pb-2">
        <!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
        {#each Array(Math.min(passedStops?.length ?? 0, 20)) as _, i (i)}
          <span class="h-0.5 w-1 grow bg-bg-surface-border"></span>
        {/each}
        <span class={`h-px rounded-full ${delayClass} p-1`}></span>
        <!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
        {#each Array(Math.min(nextStops?.length ?? 0, 25)) as _, i (i)}
          <span class="h-0.5 w-1 grow bg-fg"></span>
        {/each}
      </p>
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

<script lang="ts">
  import type { components } from '#lib/api_schema.d.ts';
  import { RouteType, StopScheduleRelationship } from '#lib/enums.js';
  import { formatDelay, formatTime, getDelayClasses } from '#lib/gtfs_util.js';
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import {
    ArrowRight,
    BusFront,
    ChevronDown,
    ChevronUp,
    Crosshair,
    Gauge,
    Minimize,
    TrainFrontTunnel,
    TramFront,
    X
  } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
    minimizeParent: () => void;
  }

  let { mapState, minimizeParent }: Props = $props();

  let selectedVehicle = $derived(mapState.selectedVehicle);

  const firstStop = $derived(selectedVehicle?.stops_data.at(0));
  const lastStop = $derived(selectedVehicle?.stops_data.at(-1));
  const currentStop = $derived(selectedVehicle?.props.next_stop ?? 0);
  const passedStops = $derived(selectedVehicle?.stops_data.slice(0, currentStop));
  const nextStops = $derived(selectedVehicle?.stops_data.slice(currentStop));
  let expandPassedStops = $state(false);
</script>

{#snippet displayVisit(visit: components['schemas']['RealtimeStopDto'], extclass: string = '')}
  <li
    class={extclass +
      ' flex flex-row items-center gap-2 p-5 ' +
      (visit.schedule_relationship === StopScheduleRelationship.Skipped ? 'line-through' : '')}
  >
    {const classes = $derived(getDelayClasses(visit.real_time, visit.departure_delay))}
    <div class={classes + ''}>
      {#if visit.departure_delay === 0}
        <p>{formatTime(visit.departure_time)}</p>
      {:else}
        <p class="line-through">
          {formatTime(visit.departure_time - visit.departure_delay)}
        </p>
        <p>{formatTime(visit.departure_time)}</p>
      {/if}
    </div>
    <span class={classes + ' text-center'}>
      {formatDelay(visit.departure_delay, visit.schedule_relationship)}</span
    >
    <span>{visit.stop_info.name}</span>
    <button
      class="ml-auto cursor-pointer self-center rounded border border-bg-surface-border bg-bg-surface"
      onclick={() => {
        mapState.appParams.selectStop(visit.stop_id);
      }}
    >
      <ArrowRight />
    </button>
  </li>
{/snippet}

{#if selectedVehicle}
  <section class="flex flex-col items-center gap-2">
    <div class="flex flex-row gap-2 text-center text-2xl">
      <h2 class="rounded bg-bg-surface p-2">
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
      </h2>
      <button
        class="cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-2"
        onclick={() => {
          mapState.zoomTo(selectedVehicle.props.lon, selectedVehicle.props.lat);
        }}
      >
        <Crosshair />
      </button>
      <div class="flex flex-col justify-around gap-2">
        <button
          class="grow cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-2 md:hidden"
          onclick={() => {
            minimizeParent();
          }}
        >
          <Minimize />
        </button>
        <button
          onclick={() => {
            mapState.appParams.selectVehicle(null);
          }}
          class="grow cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-2"
        >
          <X />
        </button>
      </div>
    </div>
    <div class="inline-flex items-center gap-2">
      <span class="inline-flex gap-1 rounded bg-bg-surface p-1">
        {#if selectedVehicle.props.route_type === RouteType.Tram}
          <TramFront />
        {:else if selectedVehicle.props.route_type === RouteType.Metro}
          <TrainFrontTunnel />
        {:else}
          <BusFront />
        {/if}
        <span>{selectedVehicle.props.id}</span>
      </span>
      <span>·</span>
      <span class="inline-flex gap-1 rounded bg-bg-surface p-1">
        <Gauge />
        {selectedVehicle.props.speed} km/h
      </span>
    </div>
  </section>
  <section class="flex h-full flex-col gap-2 overflow-y-scroll pb-2">
    <h2 class="self-center p-2 text-2xl">Arrêts</h2>

    <ul class="rounded bg-bg-surface">
      {@render displayVisit(firstStop!)}
    </ul>
    <label
      for="open-stops"
      class="inline-flex cursor-pointer items-center gap-2 self-center text-2xl"
      >Arrêts intermédiaires: {(passedStops?.length ?? 0) - 1}
      {#if expandPassedStops}
        <ChevronUp />
      {:else}
        <ChevronDown />
      {/if}
    </label>
    <input
      type="checkbox"
      id="open-stops"
      class="appearance-none"
      bind:checked={expandPassedStops}
    />
    {#if expandPassedStops}
      <ul class="rounded bg-bg-surface">
        {#each passedStops as visit, i (i)}
          <!-- Skip first stop-->
          {#if i != 0 && visit.stop_sequence != lastStop?.stop_sequence}
            {@render displayVisit(visit, 'text-fg-grayed')}
          {/if}
        {/each}
      </ul>
    {/if}
    <ul class="rounded bg-bg-surface">
      {#each nextStops as visit (visit.stop_sequence)}
        {#if visit.stop_sequence != lastStop?.stop_sequence}
          {@render displayVisit(visit)}
        {/if}
      {/each}
    </ul>
    <ul class="rounded bg-bg-surface">
      {@render displayVisit(lastStop!)}
    </ul>
  </section>
{/if}

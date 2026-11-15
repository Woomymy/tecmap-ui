<script lang="ts">
  import { RouteType, StopScheduleRelationship } from '#lib/enums.js';
  import { formatDelay, formatTime, getDelayClasses } from '#lib/gtfs_util.js';
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import {
    BusFront,
    ChevronDown,
    ChevronUp,
    Info,
    MapPinned,
    Minimize,
    Rss,
    Slash,
    TrainFrontTunnel,
    TramFront
  } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
    minimizeParent: () => void;
  }

  let expandLines = $state(true);
  let expandDepartures = $state(true);
  let { mapState, minimizeParent }: Props = $props();

  let selectedStop = $derived(mapState.selectedStop);
</script>

{#if selectedStop}
  <section class="flex flex-col items-center gap-2">
    <div class="flex justify-around gap-2">
      <h1 class="rounded bg-bg-surface p-2 text-2xl">{selectedStop.details.name}</h1>
      <button
        class="cursor-pointer rounded border border-bg-surface-border bg-bg-surface p-2 md:hidden"
        onclick={() => {
          minimizeParent();
        }}><Minimize /></button
      >
    </div>
    {#if !!selectedStop?.details.desc}
      <p class="rounded bg-bg-surface p-2">{selectedStop.details.desc}</p>
    {/if}
    <div class="inline-flex items-center gap-2">
      <p class="inline-flex gap-2 rounded bg-bg-surface p-2" title="Zone" aria-label="Zone">
        <MapPinned />
        {selectedStop.details.zone_id}
      </p>
      <p>·</p>
      <p class="inline-flex gap-2 rounded bg-bg-surface p-2">
        <Info />
        {selectedStop.details.id}
      </p>
      <p>·</p>
      <p class="inline-flex gap-2 rounded bg-bg-surface p-2">
        {selectedStop.details.location_type}
      </p>
    </div>
  </section>
  <h2 class="inline-flex items-center gap-2 self-center text-2xl">
    Lignes <label class="hover:cursor-pointer" for="expand-lines">
      {#if expandLines}
        <ChevronUp />
      {:else}
        <ChevronDown />
      {/if}
    </label>
    <input class="appearance-none" type="checkbox" bind:checked={expandLines} id="expand-lines" />
  </h2>
  {#if expandLines}
    <div class="flex flex-row flex-wrap items-start justify-stretch gap-2 overflow-y-scroll">
      {#each selectedStop.details.lines as line (`${line.route_short_name}-${line.route_color}-${line.heading}`)}
        <div class="rounded bg-bg-surface p-1">
          <span
            class="rounded p-0.5 text-right text-black"
            style={'background-color: #' + line.route_color + '; color: #' + line.route_text_color}
          >
            {line.route_short_name}
          </span>
          <span>{line.heading}</span>
        </div>
      {/each}
    </div>
  {/if}
  <h2 class="inline-flex items-center gap-2 self-center text-2xl">
    Départs <label class="hover:cursor-pointer" for="expand-departures">
      {#if expandDepartures}
        <ChevronUp />
      {:else}
        <ChevronDown />
      {/if}
    </label>
    <input
      class="appearance-none"
      type="checkbox"
      bind:checked={expandDepartures}
      id="expand-departures"
    />
  </h2>

  {#if expandDepartures}
    <section class="overflow-y-scroll pb-2">
      <ul class="flex flex-col gap-5">
        {#each selectedStop.next_busses as visit (visit.trip_id)}
          <li
            class={'flex flex-row items-center gap-2 bg-bg-surface p-5 ' +
              (visit.schedule_relationship === StopScheduleRelationship.Skipped
                ? 'line-through'
                : '')}
          >
            {#if visit.real_time}
              <Rss color="#85aff2" />
            {:else}
              <Slash>
                <Rss />
              </Slash>
            {/if}
            {const classes = $derived(getDelayClasses(visit.real_time, visit.departure_delay))}
            <div class={classes}>
              {#if visit.departure_delay === 0}
                <p>{formatTime(visit.departure_time)}</p>
              {:else}
                <p class="line-through">
                  {formatTime(visit.departure_time - visit.departure_delay)}
                </p>
                <p>{formatTime(visit.departure_time)}</p>
              {/if}
            </div>
            <span class={`${classes} text-center`}>
              {formatDelay(visit.departure_delay, visit.schedule_relationship)}</span
            >
            <span
              style={'background-color: #' +
                visit.route_color +
                '; color: #' +
                visit.route_text_color}
              class="rounded p-0.5 text-black">{visit.route_short_name}</span
            >
            <span>{visit.trip_last_stop_name}</span>
            {#if visit.real_time}
              {const visitVehicle = $derived(mapState.getVehicleByTripId(visit.trip_id))}
              {#if visitVehicle}
                <button
                  class="ml-auto inline-flex cursor-pointer gap-2 rounded border border-bg-surface-border bg-bg p-2"
                  onclick={() => {
                    mapState.appParams.selectVehicle(visitVehicle.properties.id);
                  }}
                >
                  {#if visitVehicle.properties.route_type === RouteType.Tram}
                    <TramFront />
                  {:else if visitVehicle.properties.route_type === RouteType.Metro}
                    <TrainFrontTunnel />
                  {:else}
                    <BusFront />
                  {/if}
                  {visitVehicle.properties.id}
                </button>
              {/if}
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
{/if}

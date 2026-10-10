<script lang="ts">
  import { type components } from '$lib/api_schema';
  import { RouteType, StopScheduleRelationship } from '$lib/enums';
  import { formatDelay, formatTime, getDelayClasses } from '$lib/gtfs_util';
  import { AppParamsKeys } from '$lib/state/AppParams.svelte';
  import type { MapState } from '$lib/state/MapState.svelte';
  import {
    ArrowRight,
    BusFront,
    ChevronDown,
    ChevronUp,
    Gauge,
    Info,
    MapPinned,
    Maximize,
    Minimize,
    Rss,
    Slash,
    TrainFrontTunnel,
    TramFront,
    X
  } from '@lucide/svelte';
  import Crosshair from '@lucide/svelte/icons/crosshair';

  interface Props {
    mapState: MapState;
  }

  let expandDepartures = $state(true);
  let expandLines = $state(true);
  let expandPassedStops = $state(false);

  let { mapState }: Props = $props();
  const hasError = $derived.by(() => {
    if (mapState.appParams.get(AppParamsKeys.focusedStopId)) {
      return !!mapState.focusedStopError;
    } else if (mapState.appParams.get(AppParamsKeys.focusedVehicleId)) {
      return !!mapState.focusedVehicleError;
    }
  });

  let heightVh = $state(60);

  const maxHeight = 95;
  const minHeight = 0;

  let isDragging = $state(false);
  let startY = 0;
  let startHeight = 0;

  const focusedStop = $derived(mapState.focusedStop);
  const focusedVehicle = $derived(mapState.focusedVehicle);
  const firstStop = $derived(focusedVehicle?.stops_data.at(0));
  const lastStop = $derived(focusedVehicle?.stops_data.at(-1));
  const currentStop = $derived(focusedVehicle?.props.next_stop ?? 0);
  const passedStops = $derived(focusedVehicle?.stops_data.slice(0, currentStop));
  const nextStops = $derived(focusedVehicle?.stops_data.slice(currentStop));

  function onPointerMove(e: PointerEvent) {
    if (!isDragging) return;
    const deltaY = startY - e.clientY;
    const vhDelta = (deltaY / window.innerHeight) * 100;
    heightVh = Math.min(Math.max(minHeight, startHeight + vhDelta), maxHeight);
  }

  function onPointerDown(e: PointerEvent) {
    isDragging = true;
    startY = e.clientY;
    startHeight = heightVh;
    (e.target as HTMLDivElement).setPointerCapture(e.pointerId);
  }
  function onPointerUp(e: PointerEvent) {
    if (!isDragging) return;
    isDragging = false;
    (e.target as HTMLDivElement).releasePointerCapture(e.pointerId);

    // Snap to the borders
    if (heightVh > 75) {
      heightVh = startHeight > heightVh ? 75 : maxHeight;
    } else if (heightVh < 25) {
      heightVh = startHeight > heightVh ? minHeight : 25;
    }
  }
</script>

<div
  class="flex flex-col gap-5 overflow-hidden bg-bg p-4 text-fg md:h-full md:w-[40%]"
  style={`height: ${heightVh}dvh;`}
>
  <div
    id="anchor"
    class="align-center flex shrink-0 justify-end gap-5 md:hidden"
    aria-roledescription="Resize the panel"
    role="region"
    onpointerdown={onPointerDown}
    onpointerup={onPointerUp}
    onpointermove={onPointerMove}
    onpointercancel={onPointerUp}
  >
    <div class="h-2 w-full cursor-grab touch-none self-center rounded-2xl bg-fg"></div>
    <div class="inline-flex gap-2">
      <Minimize
        size={36}
        class="cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-0.5"
        onclick={() => {
          heightVh = minHeight;
        }}
      />
      <Maximize
        size={36}
        class="cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-0.5"
        onclick={() => {
          heightVh = maxHeight;
        }}
      />
    </div>
  </div>
  {#if hasError && mapState.focusedStopError}
    <p>{mapState.focusedStopError}</p>
  {/if}

  {#if hasError && mapState.focusedVehicleError}
    <p>{mapState.focusedVehicleError}</p>
  {/if}

  {#if !hasError && focusedStop}
    <section class="flex flex-col items-center gap-2">
      <h1 class="rounded bg-bg-surface p-2 text-2xl">{focusedStop.details.name}</h1>
      {#if !!focusedStop.details.desc}
        <p class="rounded bg-bg-surface p-2">{focusedStop.details.desc}</p>
      {/if}
      <div class="inline-flex items-center gap-2">
        <p class="inline-flex gap-2 rounded bg-bg-surface p-2" title="Zone" aria-label="Zone">
          <MapPinned />
          {focusedStop.details.zone_id}
        </p>
        <p>·</p>
        <p class="inline-flex gap-2 rounded bg-bg-surface p-2">
          <Info />
          {focusedStop.details.id}
        </p>
        <p>·</p>
        <p class="inline-flex gap-2 rounded bg-bg-surface p-2">
          {focusedStop.details.location_type}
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
        {#each focusedStop.details.lines as line ((line.route_short_name, line.route_color))}
          <div class="rounded bg-bg-surface p-1">
            <span
              class="rounded p-0.5 text-right text-black"
              style={'background-color: #' + line.route_color}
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
          {#each focusedStop.next_busses as visit (visit.trip_id)}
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
                style={'background-color: #' + visit.route_color}
                class="rounded p-0.5 text-black">{visit.route_short_name}</span
              >
              <span>{visit.trip_last_stop_name}</span>
              {#if visit.real_time}
                {const visitVehicle = $derived(mapState.getVehicleByTripId(visit.trip_id))}
                {#if visitVehicle}
                  <button
                    class="ml-auto inline-flex cursor-pointer gap-2 rounded border border-bg-surface-border bg-bg p-2"
                    onclick={() => {
                      mapState.appParams.focusVehicle(visitVehicle.properties.id);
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
  {:else if !hasError && focusedVehicle}
    <section class="flex flex-col items-center gap-2">
      <div class="flex flex-row gap-2 text-center text-2xl">
        <h2 class="rounded bg-bg-surface p-2">
          <span
            class="rounded p-0.5 text-right text-black"
            style={'background-color: #' + focusedVehicle.props.route_color}
          >
            {focusedVehicle.props.route_short_name}
          </span>
          {lastStop?.stop_info.name}
        </h2>
        <button
          class="cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-2"
          onclick={() => {
            mapState.focusSelectedVehicle();
          }}
        >
          <Crosshair />
        </button>
        <button
          onclick={() => {
            mapState.unfocusVehicle();
          }}
          class="cursor-pointer rounded border-2 border-bg-surface-border bg-bg-surface p-2"
        >
          <X />
        </button>
      </div>
      <div class="inline-flex items-center gap-2">
        <span class="inline-flex gap-1 rounded bg-bg-surface p-1">
          {#if focusedVehicle.props.route_type === RouteType.Tram}
            <TramFront />
          {:else if focusedVehicle.props.route_type === RouteType.Metro}
            <TrainFrontTunnel />
          {:else}
            <BusFront />
          {/if}
          <span>{focusedVehicle.props.id}</span>
        </span>
        <span>·</span>
        <span class="inline-flex gap-1 rounded bg-bg-surface p-1">
          <Gauge />
          {focusedVehicle.props.speed} km/h
        </span>
      </div>
    </section>
    <section class="flex h-full flex-col gap-2 overflow-y-scroll pb-2">
      <h2 class="self-center p-2 text-2xl">Arrêts</h2>

      {#snippet displayVisit(
        visit: components['schemas']['RealtimeStopDto'],
        extclass: string = ''
      )}
        <li
          class={extclass +
            ' flex flex-row items-center gap-2 p-5 ' +
            (visit.schedule_relationship === StopScheduleRelationship.Skipped
              ? 'line-through'
              : '')}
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
              mapState.appParams.focusStop(visit.stop_id);
            }}
          >
            <ArrowRight />
          </button>
        </li>
      {/snippet}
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
  {:else}
    <p class="mt-5 text-center text-xl">Sélectionnez un arrêt ou un véhicule</p>
  {/if}
</div>

<script lang="ts">
  import VehiclePresentation from '#lib/components/VehiclePresentation.svelte';
  import { AppParamsKeys } from '#lib/state/AppParams.svelte.js';
  import type { MapState } from '#lib/state/MapState.svelte.js';
  import { MediaQuery } from 'svelte/reactivity';
  import RoutePresentation from './RoutePresentation.svelte';
  import StopSummary from './StopSummary.svelte';
  import VehicleSummary from './VehicleSummary.svelte';

  interface Props {
    mapState: MapState;
  }

  let { mapState }: Props = $props();
  const hasError = $derived.by(() => {
    if (mapState.appParams.get(AppParamsKeys.selectedStopId)) {
      return !!mapState.selectedStopError;
    } else if (mapState.appParams.get(AppParamsKeys.selectedVehicleId)) {
      return !!mapState.selectedVehicleError;
    }
  });

  const isDesktop = new MediaQuery('width >= 48rem');
  let shouldExpand = $state(false);
</script>

<div
  class="flex flex-col gap-5 overflow-hidden bg-bg p-2 text-fg md:h-full md:w-[40%] md:p-4 [:not(:has(*))]:hidden"
>
  {#if hasError && mapState.selectedStopError}
    <p>{mapState.selectedStopError}</p>
  {/if}

  {#if hasError && mapState.selectedVehicleError}
    <p>{mapState.selectedVehicleError}</p>
  {/if}

  {#if shouldExpand || isDesktop.current}
    {#if !hasError && mapState.selectedStop}
      <RoutePresentation
        {mapState}
        minimizeParent={() => {
          shouldExpand = false;
        }}
      />
    {:else if !hasError && mapState.selectedVehicle}
      <VehiclePresentation
        {mapState}
        minimizeParent={() => {
          shouldExpand = false;
        }}
      />
    {:else}
      <p class="text-center text-xl">Sélectionnez un arrêt ou un véhicule</p>
    {/if}
  {:else if !isDesktop.current}
    {#if mapState.selectedStop}
      <StopSummary
        {mapState}
        expandParent={() => {
          shouldExpand = true;
        }}
      />
    {:else if mapState.selectedVehicle}
      <VehicleSummary
        {mapState}
        expandParent={() => {
          shouldExpand = true;
        }}
      />
    {/if}
  {/if}
</div>

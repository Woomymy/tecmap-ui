<script lang="ts">
  import VehiclePresentation from '$lib/components/VehiclePresentation.svelte';
  import { AppParamsKeys } from '$lib/state/AppParams.svelte';
  import type { MapState } from '$lib/state/MapState.svelte';
  import RoutePresentation from './RoutePresentation.svelte';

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
</script>

<div class="flex flex-col gap-5 overflow-hidden bg-bg p-4 text-fg md:h-full md:w-[40%]">
  {#if hasError && mapState.selectedStopError}
    <p>{mapState.selectedStopError}</p>
  {/if}

  {#if hasError && mapState.selectedVehicleError}
    <p>{mapState.selectedVehicleError}</p>
  {/if}

  {#if !hasError && mapState.selectedStop}
    <RoutePresentation {mapState} />
  {:else if !hasError && mapState.selectedVehicle}
    <VehiclePresentation {mapState} />
  {:else}
    <p class="text-center text-xl">Sélectionnez un arrêt ou un véhicule</p>
  {/if}
</div>

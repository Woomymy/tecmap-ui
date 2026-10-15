<script lang="ts">
  import { LayerType } from '$lib/enums';
  import type { MapState } from '$lib/state/MapState.svelte';
  import { Bus, Funnel, MapPin } from '@lucide/svelte';

  interface Props {
    mapState: MapState;
  }

  let { mapState }: Props = $props();
  let showFab = $state(false);

  $effect(() => {
    // Close fab on value change
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _ = mapState.selectedLayer;
    showFab = false;
  });
</script>

<div class="flex">
  <button
    role="checkbox"
    aria-checked={showFab}
    onclick={() => {
      showFab = !showFab;
    }}
    class="relative cursor-pointer rounded-2xl bg-accent p-2 text-on-accent shadow-sm/50 hover:bg-accent md:p-4"
  >
    <Funnel size={20} class={`${showFab ? 'rotate-45' : ''} transition`} />
  </button>

  <div class={`${showFab ? 'flex' : 'hidden'} absolute right-0 bottom-full mb-2 flex-col gap-2`}>
    <label
      class="inline-flex items-center gap-1 rounded bg-accent p-2 text-xl text-on-accent shadow-sm/50 has-checked:border has-checked:border-bg-surface-border"
    >
      <input
        name="display-selection"
        type="radio"
        value={LayerType.Stops}
        class="appearance-none"
        // Hide the checkbox
        bind:group={mapState.selectedLayer}
      /><MapPin size={16} /> Arrêts
    </label>
    <label
      class="inline-flex items-center gap-1 rounded bg-accent p-2 text-xl text-on-accent shadow-sm/50 has-checked:border has-checked:border-bg-surface-border"
    >
      <input
        name="display-selection"
        value={LayerType.Vehicles}
        type="radio"
        class="appearance-none"
        // Hide the checkbox
        bind:group={mapState.selectedLayer}
      /><Bus size={16} /> Véhicules
    </label>
  </div>
</div>

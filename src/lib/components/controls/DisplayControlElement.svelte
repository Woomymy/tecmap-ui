<script lang="ts">
	import { LayerType } from "$lib/enums";
	import type { MapState } from "$lib/state/MapState.svelte";

	interface Props {
		mapState: MapState
	}

    let { mapState }: Props = $props();
</script>

<div class="flex flex-row gap-2 rounded bg-white p-2 text-black">
	<label
		for="stops"
		class="rounded border p-1 has-checked:border-none has-checked:bg-(--on-accent) has-checked:text-(--accent)"
	>
		<input
			id="stops"
			name="display-selection"
			type="radio"
			value={LayerType.Stops}
			class="appearance-none" // Hide the checkbox
            bind:group={mapState.selectedLayer}
		/>Arrêts
	</label>
	<label
		for="vehicles"
		class="rounded border p-1 has-checked:border-none has-checked:bg-(--on-accent) has-checked:text-(--accent)"
	>
		<input
			id="vehicles"
			name="display-selection"
			value={LayerType.Vehicles}
			type="radio"
			class="appearance-none" // Hide the checkbox
            bind:group={mapState.selectedLayer}
		/>Véhicules
	</label>
</div>

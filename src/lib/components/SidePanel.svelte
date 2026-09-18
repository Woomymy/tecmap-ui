<script lang="ts">
	import { type components } from '$lib/api_schema';
	import { LayerType, StopScheduleRelationship } from '$lib/enums';
	import { formatDelay, formatTime, getDelayClasses } from '$lib/gtfs_util';
	import type { MapState } from '$lib/state/MapState.svelte';
	import { SvelteDate } from 'svelte/reactivity';

	interface Props {
		mapState: MapState;
	}

	let displaySelection = $state('lines');
	let { mapState }: Props = $props();
    const now = new SvelteDate();
    let openPassedStops = $state(false);

	const focusedStop = $derived(mapState.focusedStop);
	const focusedVehicle = $derived(mapState.focusedVehicle);
	const firstStop = $derived(focusedVehicle?.stops_data.at(0));
	const lastStop = $derived(focusedVehicle?.stops_data.at(-1));
	const currentStop = $derived(focusedVehicle?.props.next_stop ?? 0);
    const passedStops = $derived(focusedVehicle?.stops_data.slice(0, currentStop));
    const nextStops = $derived(focusedVehicle?.stops_data.slice(currentStop))
</script>

<div class="flex h-[50%] flex-col gap-5 bg-(--bg) p-1 text-(--fg) md:h-full md:w-[25%]">
	{#if mapState.focusedEntity === LayerType.Stops && focusedStop}
		<section>
			<h2 class="text-2xl">{focusedStop.details.name}</h2>
			<hr class="w-[50%]" />
			<p>{focusedStop.details.desc}</p>
		</section>
		<div class="self-center">
			<label
				class="border-r-2 p-5 text-xl transition-all duration-300 hover:cursor-pointer hover:underline"
				for="lines">Lignes</label
			>
			<label
				class="p-5 text-xl transition-all duration-300 hover:cursor-pointer hover:underline"
				for="visits">Passages</label
			>
			<input
				class="appearance-none"
				type="radio"
				name="display-selection"
				id="lines"
				value="lines"
				bind:group={displaySelection}
			/>
			<input
				class="appearance-none"
				type="radio"
				name="dipslay-selection"
				id="visits"
				value="visits"
				bind:group={displaySelection}
			/>
		</div>
		{#if displaySelection == 'lines'}
			<section
				class="grid grid-cols-[1fr_4fr] items-start justify-start gap-x-2 gap-y-5 overflow-y-scroll pb-2"
			>
				{#each focusedStop.details.lines as line}
					<p
						class="rounded p-0.5 text-right text-black"
						style={'background-color: #' + line.route_color}
					>
						{line.route_short_name}
					</p>
					<p>{line.heading}</p>
				{/each}
			</section>
		{:else}
			<section class="h-full overflow-y-scroll pb-2">
				<ul class="flex flex-col gap-5">
					{#each focusedStop.next_busses as visit}
						<li
							class={visit.schedule_relationship === StopScheduleRelationship.Skipped
								? 'line-through'
								: ''}
						>
							<span class={getDelayClasses(visit.real_time, visit.departure_delay)}
								>{formatTime(visit.departure_time)}
								{visit.departure_delay !== 0 ? formatDelay(visit.departure_delay) : ''}</span
							>
							<span
								style={'background-color: #' + visit.route_color}
								class="rounded p-0.5 text-black">{visit.route_short_name}</span
							>
							<span>{visit.trip_last_stop_name}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{:else if focusedVehicle}
		<section>
			<h2 class="text-xl">
				<span
					class="rounded p-0.5 text-right text-black"
					style={'background-color: #' + focusedVehicle.props.route_color}
				>
					{focusedVehicle.props.route_short_name}
				</span>
				{lastStop?.stop_info.name}
			</h2>
			<p>Véhicule {focusedVehicle.props.id}</p>
		</section>
		<section class="h-full overflow-y-scroll pb-2">
			<h2 class="text-2xl">Arrêts</h2>
            
			{#snippet displayVisit(visit: components["schemas"]["RealtimeStopDto"], extclass: string = "")}
				<li
					class={`${extclass} ` + (visit.schedule_relationship === StopScheduleRelationship.Skipped
						? 'line-through'
						: '')}
				>
					<span class={getDelayClasses(visit.real_time, visit.departure_delay)}
						>{formatTime(visit.departure_time)}
						{visit.departure_delay !== 0 ? formatDelay(visit.departure_delay) : ''}</span
					>
					<span>{visit.stop_info.name}</span>
				</li>
			{/snippet}
            <ul>
                {@render displayVisit(firstStop!!)}
            </ul>
            <label for="open-stops" class="cursor-pointer text-xl">Arrêts intermédiaires: {(passedStops?.length ?? 0) - 1}  {openPassedStops ? "⌃" : "⌄"}</label>
            <input type="checkbox" id="open-stops" class="appearance-none" bind:checked={openPassedStops}>
            {#if openPassedStops}
            <ul>

                {#each passedStops as visit, i}
                    <!-- Skip first stop-->
                    {#if i != 0 && visit.stop_sequence != lastStop?.stop_sequence}
                        {@render displayVisit(visit, "text-(--fg-gray)")}
                    {/if}
                {/each}
            </ul>
            {/if}
			<ul>
				{#each nextStops as visit}
                    {#if visit.stop_sequence != lastStop?.stop_sequence}
                        {@render displayVisit(visit)}
                    {/if}
				{/each}
			</ul>
            <ul>
                {@render displayVisit(lastStop!!)}
            </ul>
		</section>
	{:else}
		<p class="mt-5">Sélectionnez d'abbord un arrêt ou un véhicule</p>
	{/if}
</div>

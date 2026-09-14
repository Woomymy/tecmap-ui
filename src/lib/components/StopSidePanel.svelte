<script lang="ts">
	import { StopScheduleRelationship } from '$lib/enums';
	import { formatDelay, formatTime, getDelayClasses } from '$lib/gtfs_util';
	import type { FocusedStop } from '$lib/states';

	interface Props {
		stop: FocusedStop;
	}

    let displaySelection = $state("lines");
	let { stop }: Props = $props();
</script>

<div class="w-[25%] bg-(--bg) text-(--fg) p-1 h-full flex flex-col gap-5">
	{#if stop.id && stop.details}
    <section>
		<h2>{stop.details.name}</h2>
        <hr>
		<p>{stop.details.desc}</p>
    </section>
    <div class="self-center">
        <label class="hover:underline transition-all duration-300 text-xl hover:cursor-pointer border-r-2 p-5" for="lines">Lignes</label>
        <label class="hover:underline transition-all duration-300 text-xl hover:cursor-pointer p-5" for="visits">Passages</label>
        <input class="appearance-none" type="radio" name="display-selection" id="lines" value="lines" bind:group={displaySelection}>
        <input class="appearance-none" type="radio" name="dipslay-selection" id="visits" value="visits" bind:group={displaySelection}>
    </div>
    {#if displaySelection == "lines"}
    <section class="overflow-y-scroll grid grid-cols-[1fr_4fr] items-start justify-start gap-x-2 gap-y-5">
		{#each stop.details.lines as line}
				<p class="rounded p-0.5 text-black text-right" style={'background-color: #' + line.route_color}
					>{line.route_short_name}</p
				>
				<p>{line.heading}</p>
		{/each}
    </section>
    {:else}
    <section class="overflow-y-scroll h-full">
        <ul class="gap-5 flex flex-col">
        {#each stop.next_busses as visit}
            <li class={visit.schedule_relationship === StopScheduleRelationship.Skipped ? "line-through" : ""}>
                <span class={getDelayClasses(visit.real_time, visit.departure_delay)}>{formatTime(visit.departure_time)} {visit.departure_delay !== 0 ? formatDelay(visit.departure_delay) : ""}</span>
                <span style={'background-color: #' + visit.route_color} class="text-black p-0.5 rounded">{visit.route_short_name}</span>
                <span>{visit.trip_last_stop_name}</span>
            </li>
        {/each}
        </ul>
    </section>
    {/if}

	{:else}
		<p class="mt-5">Sélectionnez d'abbord un arrêt</p>
	{/if}
</div>

<style lang="postcss">
	@reference "tailwindcss";
	h2 {
		@apply text-xl pb-1;
	}
    section {
        @apply pb-2;
    }

    hr {
        @apply w-[50%];
    }
</style>

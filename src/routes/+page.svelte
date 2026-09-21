<svelte:head>
	<title>TECMap - Accueil</title>
</svelte:head>

<script lang="ts">
	import createClient from 'openapi-fetch';
	import type { paths } from '$lib/api_schema';
	import { apiBaseUrl } from '$lib/constants';
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';

	let stops_count: Awaited<ReturnType<typeof getStopsCount>> | undefined = $state();
	let routes_count: Awaited<ReturnType<typeof getRoutesCount>> | undefined = $state();
	let vehicles_count: Awaited<ReturnType<typeof getVehiclesCount>> | undefined = $state();

	const client = createClient<paths>({ baseUrl: apiBaseUrl });

	async function getStopsCount() {
		return client.GET('/api/v1/stops/count');
	}

	async function getVehiclesCount() {
		return client.GET('/api/v1/vehicles/count');
	}

	async function getRoutesCount() {
		return client.GET('/api/v1/routes/count');
	}

	onMount(async () => {
		stops_count = await getStopsCount();
		vehicles_count = await getVehiclesCount();
		routes_count = await getRoutesCount();
	});
</script>

<Header />

<div class="m-5">
	<h1 class="text-3xl"><b>TECMap</b></h1>

	<hr class="mt-10 mb-10 w-[25%]" />
	<p>Carte temps réel des bus LETEC</p>
	<p>Ce projet n'est pas lié à LETEC et se base sur les données opendata</p>

	<section id="stats" class="grid grid-cols-2 pt-10 gap-10">
		<div>
			<p class="stat-title">Arrêts</p>
			<p class="stat-count">
				{stops_count && stops_count.data ? stops_count.data.count : 'Inconnu'}
			</p>
		</div>
		<div>
			<p class="stat-title">Véhicules</p>
			<p class="stat-count">
				{vehicles_count && vehicles_count.data ? vehicles_count.data.count : 'Inconnu'}
			</p>
		</div>
		<div>
			<p class="stat-title">Ligne</p>
			<p class="stat-count">
				{routes_count && routes_count.data ? routes_count.data.count : 'Inconnu'}
			</p>
		</div>
	</section>
</div>

<style lang="postcss">
	@reference "tailwindcss";
	#stats div {
        @apply text-2xl;
        .stat-title {
        @apply font-bold;
		}
		.stat-count {
			@apply text-amber-300;
		}
	}
</style>

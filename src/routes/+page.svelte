<svelte:head>
	<title>TECMap - Accueil</title>
</svelte:head>

<script lang="ts">
	import createClient from 'openapi-fetch';
	import type { paths } from '$lib/api_schema';
	import { apiBaseUrl } from '$lib/constants';
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import { goto } from '$app/navigation';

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

<div class="m-5 text-xl">
	<h1 class="text-7xl font-poppins font-extrabold">TECMap</h1>

	<p class="mt-5">Suivrez en temps réel la position des bus <b>LETEC</b></p>
	<p>Affichez l'itinéraire, les prochains passages à un arrêt, ...</p>
	<p class="italic">Ce projet n'est pas affilié à LETEC et est basé sur les données Open Data</p>

	<button
		onclick={() => goto('/map')}
		class="bg-accent text-on-accent rounded p-4 text-2xl hover:border mt-5 hover:cursor-pointer"
	>Ouvrir la carte →</button>

	<h2 class="text-5xl text-center mt-5 mb-5">Statistiques</h2>
	<section id="stats" class="grid grid-cols-2 md:grid-cols-3 text-3xl pt-10 gap-10">
		<div>
			<p class="font-bold">Arrêts</p>
			<p class="text-text-accent">
				{stops_count && stops_count.data ? stops_count.data.count : 'Inconnu'}
			</p>
		</div>
		<div>
			<p class="font-bold">Véhicules en circulation</p>
			<p class="text-text-accent">
				{vehicles_count && vehicles_count.data ? vehicles_count.data.count : 'Inconnu'}
			</p>
		</div>
		<div>
			<p class="font-bold">Lignes</p>
			<p class="text-text-accent">
				{routes_count && routes_count.data ? routes_count.data.count : 'Inconnu'}
			</p>
		</div>
	</section>
</div>

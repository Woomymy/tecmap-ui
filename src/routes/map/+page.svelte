<script lang="ts">
	import 'svelte-maplibre-gl/vite';
	import {
		MapLibre,
		NavigationControl,
		RasterTileSource,
		RasterLayer,
		ScaleControl,
		GeoJSONSource,
		CircleLayer,
		SymbolLayer,
		CustomControl
	} from 'svelte-maplibre-gl';
	import * as maplibregljs from 'maplibre-gl';
	import { apiBaseUrl, belgiumBounds } from '$lib/constants';
	import createClient from 'openapi-fetch';
	import type { paths } from '$lib/api_schema';
	import { onMount } from 'svelte';
	import { expandClusters, loadSvg, selectStop } from '$lib/ui';
	import Header from '$lib/components/Header.svelte';
	import type { FocusedStop } from '$lib/states';
	import { LayerType, SourceType, StopsLayers, VehiclesLayers } from '$lib/enums';
	import { DisplayControl } from '$lib/components/controls/DisplayControl';
	import StopSidePanel from '$lib/components/StopSidePanel.svelte';
	import { SidePanelControl } from '$lib/components/controls/SidePanelControl';

	let showSidePanel = $state({ value: false });
	let map: maplibregljs.Map | undefined = $state.raw();
	let focusedStop: FocusedStop = $state({ id: null, details: null, next_busses: null });
	let cursor = $state('default');

	const client = createClient<paths>({ baseUrl: apiBaseUrl });
	let selectValue = $state({ value: LayerType.Stops });
	const displayControl = new DisplayControl(selectValue);
	const sidePanelControl = new SidePanelControl(showSidePanel);
	let stopsVisible = $state(true);
	let vehiclesVisible = $state(false);

	$effect(() => {
		if (map) {
			if (selectValue.value === LayerType.Stops) {
				stopsVisible = true;
				vehiclesVisible = false;
			} else {
				stopsVisible = false;
				vehiclesVisible = true;
			}
		}
	});

	let stopsData: Awaited<ReturnType<typeof getStops>> | undefined = $state(undefined);

	async function getStops() {
		return client.GET('/api/v1/stops', {
			params: {
				query: {
					min_lon: belgiumBounds[0],
					min_lat: belgiumBounds[1],
					max_lon: belgiumBounds[2],
					max_lat: belgiumBounds[3]
				}
			}
		});
	}

	async function getVehicles() {
		const bounds = map?.getBounds();
		if (bounds) {
			return client.GET('/api/v1/vehicles', {
				params: {
					query: {
						min_lon: bounds.getWest(),
						min_lat: bounds.getNorth(),
						max_lon: bounds.getEast(),
						max_lat: bounds.getSouth()
					}
				}
			});
		}
	}

	onMount(async () => {
		stopsData = await getStops();

		const source = map?.getSource(SourceType.Stops);
		if (source && stopsData?.data) {
			(source as maplibregljs.GeoJSONSource).setData(stopsData.data);
		}

		const vehiclesData = await getVehicles();

		const vehiclesSource = map?.getSource(SourceType.Vehicles);
		if (vehiclesSource && vehiclesData?.data) {
			(vehiclesSource as maplibregljs.GeoJSONSource).setData(vehiclesData.data);
		}

		const wsPath: keyof paths = '/api/v1/ws/vehicles';
		let websocket = new WebSocket(`${apiBaseUrl}${wsPath}`);

		websocket.onmessage = (ev) => {
			const vehiclesSource: maplibregljs.GeoJSONSource | undefined = map?.getSource(
				SourceType.Vehicles
			);
			const geojson = JSON.parse(ev.data);
			if (vehiclesSource) {
				vehiclesSource.setData(geojson);
			}
		};

		websocket.onclose = () => {
			setTimeout(() => {
				websocket = new WebSocket(`${apiBaseUrl}${wsPath}`);
			}, 3000);
		};
		map?.on('moveend', async () => {
			const bounds = map?.getBounds();

			// Send new viewbox to vehicles websocket
			if (websocket && bounds) {
				websocket.send(
					JSON.stringify({
						min_lat: bounds.getSouth(),
						min_lon: bounds.getWest(),
						max_lat: bounds.getNorth(),
						max_lon: bounds.getEast()
					})
				);
			}
		});

		await loadSvg(map, 'arrow', `/assets/arrow.svg`)
		map?.setMissingStyleImageResolver(async (id) => {
			await loadSvg(map, id, `/assets/${id}.svg`);
		});
	});

	async function onmouseenter() {
		cursor = 'pointer';
	}
	async function onmouseleave() {
		cursor = 'default';
	}
</script>

<div class="flex h-screen flex-col overflow-hidden">
	<Header>
		{#if focusedStop.id && focusedStop.details}
			<p class="rounded bg-(--surface-on-accent) p-2">{focusedStop.details.name}</p>
		{:else}
			<p class="rounded bg-(--surface-on-accent) p-2">Cliquez sur un arrêt</p>
		{/if}
	</Header>
	<div class="flex min-h-0 flex-1 flex-col md:flex-row">
		<MapLibre
			class="w-full flex-1"
			zoom={2}
			bind:map
			center={[4.67, 50.64]}
			bounds={[
				[belgiumBounds[0], belgiumBounds[1]],
				[belgiumBounds[2], belgiumBounds[3]]
			]}
			maxBounds={[
				[belgiumBounds[0], belgiumBounds[1]],
				[belgiumBounds[2], belgiumBounds[3]]
			]}
			{cursor}
		>
			<RasterTileSource
				tiles={['https://tile.openstreetmap.org/{z}/{x}/{y}.png']}
				tileSize={256}
				minzoom={0}
				maxzoom={19}
				attribution="© OpenStreetMap contributors"
			>
				<RasterLayer />
			</RasterTileSource>
			<GeoJSONSource
				id={SourceType.Stops}
				cluster={true}
				data={{}}
				clusterMaxZoom={10}
				clusterRadius={40}
			>
				{#if stopsVisible}
					<CircleLayer
						id={StopsLayers.Clusters}
						filter={['has', 'point_count']}
						paint={{
							'circle-color': [
								'step',
								['get', 'point_count'],
								'#fde582',
								50,
								'rgb(255, 218, 69)',
								200,
								'#ffcc00'
							],
							'circle-radius': ['step', ['get', 'point_count'], 14, 50, 18, 200, 24],
							'circle-stroke-width': 1,
							'circle-stroke-color': '#000'
						}}
						onclick={(e) => expandClusters(map, StopsLayers.Clusters, e)}
						{onmouseenter}
						{onmouseleave}
					/>
					<SymbolLayer
						id={StopsLayers.ClustersCountText}
						filter={['has', 'point_count']}
						layout={{
							'text-field': ['get', 'point_count_abbreviated'],
							'text-size': 14
						}}
						paint={{
							'text-color': '#000'
						}}
					/>
					<CircleLayer
						id={StopsLayers.Points}
						filter={['!', ['has', 'point_count']]}
						paint={{
							'circle-color': '#ff8000',
							'circle-radius': 6,
							'circle-stroke-width': 1,
							'circle-stroke-color': '#000'
						}}
						onclick={(e) => selectStop(map, focusedStop, StopsLayers.Points, e)}
						{onmouseenter}
						{onmouseleave}
					/>
				{/if}
			</GeoJSONSource>
			<GeoJSONSource
				id={SourceType.Vehicles}
				cluster={true}
				data={{}}
				clusterMaxZoom={10}
				clusterRadius={40}
			>
				{#if vehiclesVisible}
					<CircleLayer
						id={VehiclesLayers.Clusters}
						filter={['has', 'point_count']}
						paint={{
							'circle-color': [
								'step',
								['get', 'point_count'],
								'#ffa347',
								50,
								'#ff9a35',
								200,
								'#ff8000'
							],
							'circle-radius': ['step', ['get', 'point_count'], 14, 50, 18, 200, 24],
							'circle-stroke-width': 1,
							'circle-stroke-color': '#000'
						}}
						onclick={(e) => expandClusters(map, VehiclesLayers.Clusters, e)}
						{onmouseenter}
						{onmouseleave}
					/>
					<SymbolLayer
						id={VehiclesLayers.ClustersCountText}
						filter={['has', 'point_count']}
						layout={{
							'text-field': ['get', 'point_count_abbreviated'],
							'text-size': 14
						}}
						paint={{
							'text-color': '#000'
						}}
					/>
					<SymbolLayer
						id={VehiclesLayers.PointsBorders}
						filter={['!', ['has', 'point_count']]}
						layout={{
							'icon-image': 'arrow',
							'icon-allow-overlap': true,
							'icon-rotate': ["get", "bearing"],
							'icon-size': 0.9,
							'icon-rotation-alignment': 'map',
						}}
						paint={{
							'icon-color': "#000"
						}}
					/>
					<SymbolLayer
						id={VehiclesLayers.Points}
						filter={['!', ['has', 'point_count']]}
						layout={{
                    		'icon-image': 'arrow',
                    		'icon-allow-overlap': true,
                    		'icon-rotate': ["get", "bearing"],
                    		'icon-size': 0.8,
                    		'icon-rotation-alignment': 'map',
						}}
						paint={{
							'icon-color': ["concat", "#", ["get", "route_color"]]
						}}
						//onclick={(e) => selectStop(map, focusedStop, StopsLayers.Points, e)}
						{onmouseenter}
						{onmouseleave}
					/>
					<SymbolLayer
						id={VehiclesLayers.PointsText}
						filter={['!', ['has', 'point_count']]}
						layout={{
		                    "text-field": ["get", "route_short_name"],
		                    "text-size": 14,
		                    "text-allow-overlap": true,
		                    "text-ignore-placement": true,
						}}
						paint={{
							'text-color': '#000'
						}}
						{onmouseenter}
						{onmouseleave}
					/>
				{/if}
			</GeoJSONSource>
			<CustomControl position="top-left" control={displayControl} />
			<ScaleControl />
			<NavigationControl />
			<CustomControl position="top-right" control={sidePanelControl} />
		</MapLibre>

		{#if showSidePanel.value}
			<StopSidePanel stop={focusedStop} />
		{/if}
	</div>
</div>

<style>
	:global(body),
	:global(html) {
		height: 100%;
	}
</style>

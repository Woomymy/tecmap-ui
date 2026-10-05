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
    CustomControl,
    LineLayer,
    GeolocateControl
  } from 'svelte-maplibre-gl';
  import { belgiumBounds } from '$lib/constants';
  import { onMount } from 'svelte';
  import Header from '$lib/components/Header.svelte';
  import { RouteType, SourceType, StopsLayers, TripShapeLayers, VehiclesLayers } from '$lib/enums';
  import { DisplayControl } from '$lib/components/controls/DisplayControl';
  import SidePanel from '$lib/components/SidePanel.svelte';
  import { SidePanelControl } from '$lib/components/controls/SidePanelControl';
  import { MapState } from '$lib/state/MapState.svelte';
  import LoadingView from '$lib/components/LoadingView.svelte';
  import { page } from '$app/state';
  import { HistoryControl } from '$lib/components/controls/HistoryControl';

  let cursor = $state('default');

  const mapState = new MapState(page.url.searchParams);
  const displayControl = new DisplayControl(mapState);
  const sidePanelControl = new SidePanelControl(mapState);
  const historyControl = new HistoryControl(mapState);

  onMount(async () => {
    await mapState.onMount();
  });

  async function onmouseenter() {
    cursor = 'pointer';
  }
  async function onmouseleave() {
    cursor = 'default';
  }
</script>

<svelte:head>
  <title>TECMap - Carte</title>
</svelte:head>

<div class="flex h-screen flex-col overflow-hidden">
  <Header />
  <div class="flex min-h-0 flex-1 flex-col md:flex-row">
    <MapLibre
      class="w-full flex-1"
      zoom={2}
      bind:map={mapState.map}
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
        clusterMaxZoom={12}
        clusterRadius={40}
      >
        {#if mapState.showStops}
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
            onclick={(e) => mapState.expandCluster(StopsLayers.Clusters, e)}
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
            onclick={(e) => mapState.selectStop(e)}
            {onmouseenter}
            {onmouseleave}
          />
        {/if}
      </GeoJSONSource>
      <GeoJSONSource
        id={SourceType.Vehicles}
        cluster={true}
        data={{}}
        clusterMaxZoom={12}
        clusterRadius={40}
      >
        {#if mapState.showVehicles}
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
            onclick={(e) => mapState.expandCluster(VehiclesLayers.Clusters, e)}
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
              'icon-image': [
                'match',
                ['get', 'route_type'],
                RouteType.Bus,
                'arrow-bus',
                RouteType.Tram,
                'arrow-tram',
                RouteType.Metro,
                'arrow-tram',
                'arrow-bus'
              ],
              'icon-allow-overlap': true,
              'icon-rotate': ['get', 'bearing'],
              'icon-size': 0.22,
              'icon-rotation-alignment': 'map'
            }}
            paint={{
              'icon-color': '#000'
            }}
          />
          <SymbolLayer
            id={VehiclesLayers.Points}
            filter={['!', ['has', 'point_count']]}
            layout={{
              'icon-image': [
                'match',
                ['get', 'route_type'],
                RouteType.Bus,
                'arrow-bus',
                RouteType.Tram,
                'arrow-tram',
                RouteType.Metro,
                'arrow-tram',
                'arrow-bus'
              ],
              'icon-allow-overlap': true,
              'icon-rotate': ['get', 'bearing'],
              'icon-size': 0.2,
              'icon-rotation-alignment': 'map'
            }}
            paint={{
              'icon-color': ['concat', '#', ['get', 'route_color']]
            }}
            onclick={(e) => mapState.selectVehicle(e)}
            {onmouseenter}
            {onmouseleave}
          />
          <SymbolLayer
            id={VehiclesLayers.PointsText}
            filter={['!', ['has', 'point_count']]}
            layout={{
              'text-field': ['get', 'route_short_name'],
              'text-size': 14,
              'text-allow-overlap': true,
              'text-ignore-placement': true
            }}
            paint={{
              'text-color': '#000'
            }}
            {onmouseenter}
            {onmouseleave}
          />
        {/if}
      </GeoJSONSource>
      <GeoJSONSource id={SourceType.TripShape} data={{}}>
        <LineLayer
          id={TripShapeLayers.Border}
          layout={{
            'line-join': 'round',
            'line-cap': 'round'
          }}
          paint={{
            'line-color': '#000',
            'line-width': 8,
            'line-opacity': 0.9
          }}
        />
        <LineLayer
          id={TripShapeLayers.Shape}
          layout={{
            'line-join': 'round',
            'line-cap': 'round'
          }}
          paint={{
            'line-color': ['concat', '#', ['get', 'route_color']],
            'line-width': 5,
            'line-opacity': 0.9
          }}
        />
      </GeoJSONSource>
      <GeoJSONSource id={SourceType.TripShapeStops} data={{}}>
        <CircleLayer
          id={TripShapeLayers.StopsPoints}
          filter={['!', ['has', 'point_count']]}
          paint={{
            'circle-color': '#ff8000',
            'circle-radius': 12,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#000'
          }}
          onclick={(e) => mapState.selectStop(e, TripShapeLayers.StopsPoints)}
          {onmouseenter}
          {onmouseleave}
        />
        <SymbolLayer
          id={TripShapeLayers.StopsPointsText}
          filter={['!', ['has', 'point_count']]}
          layout={{
            'text-field': ['get', 'stop_sequence'],
            'text-size': 14,
            'text-allow-overlap': true
          }}
          paint={{
            'text-color': '#000'
          }}
          {onmouseenter}
          {onmouseleave}
        />
      </GeoJSONSource>
      <CustomControl position="top-left" control={displayControl} />
      <ScaleControl />
      <NavigationControl />
      <CustomControl position="top-right" control={sidePanelControl} />
      <GeolocateControl />
      <CustomControl position="top-left" control={historyControl} />
    </MapLibre>

    {#if mapState.showSidePanel}
      <SidePanel {mapState} />
    {/if}
  </div>
  {#if !mapState.isStopsLoaded()}
    <LoadingView />
  {/if}
</div>

<style>
  :global(body),
  :global(html) {
    height: 100%;
  }
</style>

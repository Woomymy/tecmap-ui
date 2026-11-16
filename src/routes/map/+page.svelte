<script lang="ts">
  import 'svelte-maplibre-gl/vite';
  import {
    MapLibre,
    NavigationControl,
    ScaleControl,
    GeoJSONSource,
    CircleLayer,
    SymbolLayer,
    CustomControl,
    LineLayer,
    GeolocateControl
  } from 'svelte-maplibre-gl';
  import { belgiumBounds } from '#lib/constants.js';
  import { onMount } from 'svelte';
  import {
    RouteType,
    SourceType,
    StopsLayers,
    TripShapeLayers,
    VehiclesLayers
  } from '#lib/enums.js';
  import { DisplayControl } from '#lib/components/controls/DisplayControl.js';
  import SidePanel from '#lib/components/SidePanel.svelte';
  import { MapState } from '#lib/state/MapState.svelte.js';
  import LoadingView from '#lib/components/LoadingView.svelte';
  import { HistoryControl } from '#lib/components/controls/HistoryControl.js';

  import { MediaQuery } from 'svelte/reactivity';

  let cursor = $state('default');

  const isDark = new MediaQuery('prefers-color-scheme: dark');
  const mapState = new MapState();
  const displayControl = new DisplayControl(mapState);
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

  <meta
    name="description"
    content="Suivez en temps réel votre bus et les prochains passages à votre arrêt"
  />
  <meta
    property="og:description"
    content="Suivez en temps réel votre bus et les prochains passages à votre arrêt"
  />
  <link rel="canonical" href="https://tecmap.woomy.be/map" />
</svelte:head>

<div class="flex min-h-0 flex-1 flex-col md:flex-row">
  <MapLibre
    style={`https://tiles.openfreemap.org/styles/${isDark.current ? 'dark' : 'liberty'}`}
    class="w-full flex-1"
    bind:zoom={mapState.zoomLevel}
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
            'circle-radius': 8,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#000'
          }}
          onclick={(e) => mapState.handleStopClick(e)}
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
          onclick={(e) => mapState.handleVehicleClick(e)}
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
            'text-color': ['concat', '#', ['get', 'route_text_color']]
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
        onclick={(e) => mapState.handleStopClick(e, TripShapeLayers.StopsPoints)}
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
    <CustomControl position="bottom-right" control={displayControl} />
    <ScaleControl />
    <NavigationControl />
    <GeolocateControl />
    <CustomControl position="top-left" control={historyControl} />
  </MapLibre>

  <SidePanel {mapState} />
</div>
{#if !mapState.stopsLoaded}
  <LoadingView />
{/if}

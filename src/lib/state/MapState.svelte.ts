import type { components, paths } from '#lib/api_schema.js';
import { apiBaseUrl, belgiumBounds } from '#lib/constants.js';
import { LayerType, SourceType, StopsLayers, VehiclesLayers, type AnyLayer } from '#lib/enums.js';
import type { GeoJSONSource, Map, MapMouseEvent } from 'maplibre-gl';
import createClient, { type Client } from 'openapi-fetch';
import arrowBus from '#lib/assets/arrow-bus.svg';
import arrowTram from '#lib/assets/arrow-tram.svg';
import type { FocusedStop, FocusedVehicle } from '#lib/states.js';
import { AppParams, AppParamsKeys } from './AppParams.svelte';

export class MapState {
  appParams: AppParams;
  selectedLayer = $state(LayerType.Stops);

  selectedStop: FocusedStop | null | undefined = $state();
  selectedVehicle: FocusedVehicle | null | undefined = $state();

  selectedStopError: string | undefined = $state();
  selectedVehicleError: string | undefined = $state();

  map: Map | undefined = $state.raw();
  zoomLevel = $state(2);

  #client: Client<paths>;
  ws: WebSocket | undefined;

  showStops = $derived(this.selectedLayer === LayerType.Stops || this.zoomLevel >= 12);
  showVehicles = $derived(this.selectedLayer === LayerType.Vehicles || this.zoomLevel >= 12);

  #stopsData: Awaited<ReturnType<typeof this.fetchStops>> | undefined = $state();
  #vehiclesData: Awaited<ReturnType<typeof this.fetchVehicles>> | undefined = $state();

  stopsLoaded: boolean = $state(false);

  constructor() {
    this.appParams = new AppParams();
    this.#client = createClient({ baseUrl: apiBaseUrl });

    $effect(() => {
      if (this.#vehiclesData) {
        this.updateVehiclesData();
      }
    });

    $effect(() => {
      if (this.selectedVehicle) {
        this.updateShape();
      }
    });

    $effect(() => {
      const stopId = this.appParams.get(AppParamsKeys.selectedStopId);
      if (!stopId) {
        this.selectedStop = null;
        return;
      }

      const abortController = new AbortController();
      const pollStops = () => {
        const feature = this.getStopById(stopId);
        if (!feature) return;

        Promise.all([
          this.#client.GET('/api/v1/stops/details', {
            params: { query: { stop_id: stopId } },
            signal: abortController.signal
          }),
          this.#client.GET('/api/v1/stops/next_busses', {
            params: { query: { stop_id: stopId } },
            signal: abortController.signal
          })
        ])
          .then(
            ([
              { data: details, error: details_error },
              { data: next_busses, error: next_busses_error }
            ]) => {
              if (details_error) {
                this.selectedStopError = "Impossible de récupérer les détails de l'arrêt";
                return;
              }

              if (next_busses_error) {
                this.selectedVehicleError =
                  "Impossible de récupérer la liste des prochains bus à l'arrêt";
                return;
              }

              if (details && this.appParams.get(AppParamsKeys.selectedStopId) === stopId) {
                this.selectedStop = {
                  id: details.id,
                  details,
                  next_busses
                };
                const { lon, lat } = this.selectedStop.details;
                if (lon && lat) {
                  this.map?.easeTo({
                    center: [lon, lat],
                    zoom: 15
                  });
                }
              }
            }
          )
          .catch(() => { });
      };

      pollStops();

      const id = setInterval(pollStops, 15000);

      return () => {
        clearInterval(id);
        abortController.abort();
      };
    });

    $effect(() => {
      const vehicleId = this.appParams.get(AppParamsKeys.selectedVehicleId);
      if (!vehicleId) {
        this.selectedVehicle = null;
        this.updateShape();
        return;
      }

      const abortController = new AbortController();

      const pollStops = async () => {
        const feature = this.getVehicleById(vehicleId);

        // Vehicle not in trip / not in gtfs rt
        if (!feature) {
          this.selectedVehicleError = 'Impossible de trouver le véhicule!';
          return;
        }

        const tripId = feature.properties.trip_id ?? '';

        const { data: trip_stops, error: stops_error } = await this.#client.GET(
          '/api/v1/trips/stops',
          {
            params: { query: { trip_id: tripId } },
            signal: abortController.signal
          }
        );

        if (stops_error) {
          this.selectedVehicleError = 'Impossible de lister les arrêts du véhicule!';
          return;
        }

        let shape: components['schemas']['GeoJsonFeatureCollection_ShapeProperties'] | null = null;
        let shape_points: { type: string; features: object[] } = {
          type: 'FeatureCollection',
          features: []
        };

        if (this.selectedVehicle) {
          shape = this.selectedVehicle.shape;
          shape_points = this.selectedVehicle.shape_points;
        }

        // The vehicle has changed the trip
        if (
          trip_stops &&
          (tripId !== this.selectedVehicle?.props.trip_id || !this.selectedVehicle)
        ) {
          const { data: shape_data } = await this.#client.GET('/api/v1/trips/shape', {
            params: { query: { trip_id: tripId } },
            signal: abortController.signal
          });

          if (shape_data) {
            shape = shape_data as unknown as typeof shape;
          }

          shape_points.features = [];
          for (const stop of trip_stops) {
            const feature = {
              type: 'Feature',
              geometry: {
                coordinates: [stop.stop_info.lon, stop.stop_info.lat],
                type: 'Point'
              },
              properties: {
                id: stop.stop_id,
                stop_sequence: stop.stop_sequence,
                relation: stop.schedule_relationship
              }
            };
            shape_points.features.push(feature);
          }
        }

        if (
          trip_stops &&
          shape &&
          this.appParams.get(AppParamsKeys.selectedVehicleId) === vehicleId
        ) {
          // Focus only if the vehicle was not already followed or id was changed
          const shouldFocus = !this.selectedVehicle || this.selectedVehicle.props.id !== vehicleId;
          this.selectedVehicleError = undefined;
          this.selectedVehicle = {
            ...this.selectedVehicle,
            props: feature.properties,
            shape,
            shape_points,
            stops_data: trip_stops
          };

          if (shouldFocus) {
            this.focusSelectedVehicle();
          }
        }
      };

      // Premier appel automatique
      pollStops().catch(() => { });

      const interval = setInterval(pollStops, 5000);
      return () => {
        clearInterval(interval);
        abortController.abort();
      };
    });
  }

  // Runs on map component mount
  async onMount() {
    // Fetch stops and vehicles data
    this.initEvents();
  }

  initEvents() {
    this.map?.on('load', async () => {
      await this.loadImages();
      this.#stopsData = await this.fetchStops();
      this.updateStopsData();
      this.stopsLoaded = true;

      this.#vehiclesData = await this.fetchVehicles();

      await this.initWs();
    });
    this.map?.on('moveend', this.updateWsViewbox);
  }

  async initWs() {
    const wsPath: keyof paths = '/api/v1/ws/vehicles';
    this.ws = new WebSocket(`${apiBaseUrl}${wsPath}`);

    this.ws.onmessage = (event) => {
      const { data: message } = event;
      const data: components['schemas']['GeoJsonFeatureCollection_VehiclePointProperties'] =
        JSON.parse(message);

      if (this.#vehiclesData?.data) {
        this.#vehiclesData = { ...this.#vehiclesData, data };
      }

      this.updateVehiclesData();
    };

    this.ws.onclose = () => {
      // Reinit ws after 3000 seconds
      setTimeout(() => {
        this.initWs();
      }, 3000);
    };
  }

  // Update WS vehicles viewbox
  async updateWsViewbox() {
    if (this.ws && this.map) {
      const bounds = this.map.getBounds();
      this.ws.send(
        JSON.stringify({
          min_lat: bounds.getSouth(),
          min_lon: bounds.getWest(),
          max_lat: bounds.getNorth(),
          max_lon: bounds.getEast()
        })
      );
    }
  }

  async fetchStops() {
    return this.#client.GET('/api/v1/stops', {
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

  async fetchVehicles() {
    let bounds;

    if (this.map) {
      const b = this.map.getBounds();
      bounds = {
        min_lon: b.getWest(),
        min_lat: b.getNorth(),
        max_lon: b.getEast(),
        max_lat: b.getSouth()
      };
    } else {
      bounds = {
        min_lon: belgiumBounds[0],
        min_lat: belgiumBounds[1],
        max_lon: belgiumBounds[2],
        max_lat: belgiumBounds[3]
      };
    }
    return this.#client.GET('/api/v1/vehicles', {
      params: {
        query: bounds
      }
    });
  }

  updateVehiclesData() {
    const source = this.map?.getSource(SourceType.Vehicles) as GeoJSONSource;
    if (source && this.#vehiclesData) {
      source.setData(this.#vehiclesData.data);
    }
  }

  updateStopsData() {
    const source = this.map?.getSource(SourceType.Stops) as GeoJSONSource;
    if (source && this.#stopsData) {
      source.setData(this.#stopsData.data);
    }
  }

  getStopById(id: string) {
    return this.#stopsData?.data?.features.find((s) => s.properties.id === id);
  }

  getVehicleById(id: string) {
    return this.#vehiclesData?.data?.features.find((v) => v.properties.id === id);
  }

  getVehicleByTripId(tripId: string) {
    return this.#vehiclesData?.data?.features.find((v) => v.properties.trip_id === tripId);
  }

  async loadImages() {
    await this.#loadSvg(this.map, 'arrow-bus', arrowBus);
    await this.#loadSvg(this.map, 'arrow-tram', arrowTram);
  }

  async #loadSvg(map: Map | undefined, name: string, url: string) {
    const res = await fetch(url);
    const svgText = await res.text();

    const img = new Image(512, 512);
    img.onload = () => {
      if (map && !map.getImage(name)) {
        map.addImage(name, img, { sdf: true, pixelRatio: 2 });
      }
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  }

  /**
   * Selects a stop for the side panel
   * @param e Click event
   * @returns
   */
  async handleStopClick(e: MapMouseEvent, layer: AnyLayer = StopsLayers.Points) {
    if (!this.map) return;
    const feats = this.map.queryRenderedFeatures(e.point, {
      layers: [layer]
    });
    const feat = feats[0];

    if (!feat) return;

    this.appParams.selectStop(feat.properties.id);
  }

  /**
   * Selects a vehicle for the side panel
   * @param e The mouse event
   */
  async handleVehicleClick(e: MapMouseEvent) {
    if (!this.map) return;
    const feats = this.map.queryRenderedFeatures(e.point, {
      layers: [VehiclesLayers.Points]
    });
    const feat = feats[0];

    if (!feat) return;

    const properties =
      feat.properties as components['schemas']['GeoJsonFeature_VehiclePointProperties_PointGeometry']['properties'];

    this.appParams.selectVehicle(properties.id);
  }

  updateShape() {
    const source = this.map?.getSource(SourceType.TripShape) as GeoJSONSource | undefined;
    const sourcePoints = this.map?.getSource(SourceType.TripShapeStops) as
      GeoJSONSource | undefined;

    if (source && sourcePoints && this.selectedVehicle) {
      source.setData(this.selectedVehicle.shape);
      sourcePoints.setData(this.selectedVehicle.shape_points);
    } else if (source && sourcePoints) {
      const emptyGeoJson = { type: 'FeatureCollection', features: [] };
      source.setData(emptyGeoJson);
      sourcePoints.setData(emptyGeoJson);
    }
  }
  /**
   * Centers the map to a specific cluster
   * @param layerId Cluster layer idd
   * @param e Click event
   * @returns
   */
  async expandCluster(layerId: VehiclesLayers | StopsLayers, e: MapMouseEvent) {
    if (!this.map) return;

    const feats = this.map.queryRenderedFeatures(e.point, {
      layers: [layerId]
    });
    const feat = feats[0];
    if (!feat) return;

    const cId = feat.properties.cluster_id;
    const source: GeoJSONSource | undefined = this.map.getSource(feat.source);

    if (source) {
      const zoom = await source.getClusterExpansionZoom(cId);

      this.map.easeTo({
        center: feat.geometry.coordinates,
        zoom
      });
    }
  }

  focusSelectedVehicle() {
    if (this.selectedVehicle) {
      const { lon, lat } = this.selectedVehicle.props;

      this.zoomTo(lon, lat);
    }
  }

  zoomTo(lon: number, lat: number, zoomLevel: number = 15) {
    this.map?.easeTo({
      center: [lon, lat],
      zoom: zoomLevel
    });
  }

  unfocusVehicle() {
    this.appParams.selectVehicle(null);
  }
}

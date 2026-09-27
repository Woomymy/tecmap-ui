import type { components, paths } from "$lib/api_schema";
import { apiBaseUrl, belgiumBounds } from "$lib/constants";
import { AppParams, LayerType, SourceType, StopsLayers, TripShapeLayers, VehiclesLayers, type AnyLayer } from "$lib/enums";
import type { GeoJSONSource, Map, MapMouseEvent } from "maplibre-gl";
import createClient, { type Client } from "openapi-fetch";
import arrowBus from '$lib/assets/arrow-bus.svg'
import arrowTram from '$lib/assets/arrow-tram.svg'
import type { FocusedStop, FocusedVehicle } from "$lib/states";
import { SvelteURLSearchParams } from "svelte/reactivity";
import { afterNavigate, goto } from "$app/navigation";
import { page } from "$app/state";
import { untrack } from "svelte";

export class MapState {
    appParams: SvelteURLSearchParams
    selectedLayer = $state(LayerType.Stops);
    showSidePanel = $state(false);

    focusedEntity: LayerType = $derived(this.selectedLayer)
    focusedStop: FocusedStop | null | undefined = $state();
    focusedVehicle: FocusedVehicle | null | undefined = $state();

    focusedVehicleError: string | undefined = $state();
    focusedStopError: string | undefined = $state();

    map: Map | undefined = $state.raw();
    #client: Client<paths>;
    ws: WebSocket | undefined;

    showStops = $derived(this.selectedLayer === LayerType.Stops);
    showVehicles = $derived(this.selectedLayer === LayerType.Vehicles);

    #stopsData: Awaited<ReturnType<typeof this.fetchStops>> | undefined = $state();
    #vehiclesData: Awaited<ReturnType<typeof this.fetchVehicles>> | undefined = $state();

    constructor(urlParams: URLSearchParams) {
        this.appParams = $state(new SvelteURLSearchParams(urlParams));
        this.#client = createClient({ baseUrl: apiBaseUrl });

        /** Navigation effects */
        afterNavigate(() => {
            const pageParams = page.url.searchParams.toString();
            const appParams = untrack(() => this.appParams.toString());
            if (pageParams !== appParams) {
                this.appParams = new SvelteURLSearchParams(page.url.searchParams)
            }
        })

        $effect(() => {
            // Update page params from app params
            const pageParams = untrack(() => page.url.searchParams.toString());
            const appParams = this.appParams.toString();
            if (pageParams !== appParams) {
                goto(`?${appParams}`);
            }
        })

        $effect(() => {
            if (this.#vehiclesData) {
                this.updateVehiclesData();
            }
        })

        $effect(() => {
            if (this.focusedVehicle) {
                this.updateShape();
            }
        })

        $effect(() => {
            const stopId = this.appParams.get(AppParams.focusedStopId)
            if (!stopId) {
                this.focusedStop = null;
                return;
            }

            const feature = this.getStopById(stopId);
            if (!feature) return;

            const aborter = new AbortController();

            Promise.all([
                this.#client.GET("/api/v1/stops/details", {
                    params: { query: { stop_id: stopId } },
                    signal: aborter.signal
                }),
                this.#client.GET("/api/v1/stops/next_busses", {
                    params: { query: { stop_id: stopId } },
                    signal: aborter.signal
                })
            ]).then(([
                { data: details, error: details_error }, { data: next_busses, error: next_busses_error }
            ]) => {
                if (details_error) {
                    this.focusedStopError = "Impossible de récupérer les détails de l'arrêt";
                    return;
                }

                if (next_busses_error) {
                    this.focusedStopError = "Impossible de récupérer la liste des prochains bus à l'arrêt";
                    return;
                }

                if (details && this.appParams.get(AppParams.focusedStopId) === stopId) {
                    this.focusedStop = {
                        id: details.id,
                        details,
                        next_busses
                    }
                    const { lon, lat } = this.focusedStop.details;
                    if (lon && lat) {
                        this.map?.easeTo({
                            center: [lon, lat],
                            zoom: 15
                        })
                    }
                }
            }).catch(() => { });

            return () => aborter.abort();
        })

        $effect(() => {
            const vehicleId = this.appParams.get(AppParams.focusedVehicleId)
            if (!vehicleId) {
                this.focusedVehicle = null;
                this.updateShape();
                return;
            }

            const abortController = new AbortController();

            const pollStops = async () => {
                const feature = this.getVehicleById(vehicleId)

                // Vehicle not in trip / not in gtfs rt
                if (!feature) {
                    this.focusedVehicleError = "Impossible de trouver le véhicule!";
                    return;
                };

                const tripId = feature.properties.trip_id ?? "";

                const { data: trip_stops, error: stops_error } = await this.#client.GET("/api/v1/trips/stops", {
                    params: { query: { trip_id: tripId } },
                    signal: abortController.signal
                });

                if (stops_error) {
                    this.focusedVehicleError = "Impossible de lister les arrêts du véhicule!";
                    return;
                }

                let shape: components["schemas"]["GeoJsonFeatureCollection_ShapeProperties"] | null = null;
                let shape_points: { type: string, features: object[] } = {
                    "type": "FeatureCollection", "features": []
                };

                if (this.focusedVehicle) {
                    shape = this.focusedVehicle.shape;
                    shape_points = this.focusedVehicle.shape_points;
                }

                // The vehicle has changed the trip
                if (trip_stops && (tripId !== this.focusedVehicle?.props.trip_id || !this.focusedVehicle)) {
                    const { data: shape_data, error: shape_error } = await this.#client.GET("/api/v1/trips/shape", {
                        params: { query: { trip_id: tripId } },
                        signal: abortController.signal
                    });

                    if (shape_data) {
                        shape = shape_data as unknown as typeof shape;
                    }

                    shape_points.features = [];
                    for (const stop of trip_stops) {
                        const feature = {
                            "type": "Feature",
                            "geometry": {
                                "coordinates": [stop.stop_info.lon, stop.stop_info.lat],
                                "type": "Point"
                            },
                            "properties": { id: stop.stop_id, stop_sequence: stop.stop_sequence, relation: stop.schedule_relationship }
                        }
                        shape_points.features.push(feature);
                    }
                }

                if (trip_stops && shape && this.appParams.get(AppParams.focusedVehicleId) === vehicleId) {
                    // Focus only if the vehicle was not already followed or id was changed
                    const shouldFocus = !this.focusedVehicle || this.focusedVehicle.props.id !== vehicleId;
                    this.focusedVehicleError = undefined;
                    this.focusedVehicle = {
                        ...this.focusedVehicle,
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
            pollStops().catch(() => { })

            const interval = setInterval(pollStops, 5000);
            return () => {
                clearInterval(interval)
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
        this.map?.on("load", async () => {
            await this.loadImages();
            this.#stopsData = await this.fetchStops();
            this.updateStopsData();

            this.#vehiclesData = await this.fetchVehicles();

            await this.initWs();
        });
        this.map?.on("moveend", this.updateWsViewbox)
    }

    async initWs() {
        const wsPath: keyof paths = "/api/v1/ws/vehicles";
        this.ws = new WebSocket(`${apiBaseUrl}${wsPath}`);

        this.ws.onmessage = (event) => {
            const { data: message } = event;
            const data: components["schemas"]["GeoJsonFeatureCollection_VehiclePointProperties"] = JSON.parse(message);

            if (this.#vehiclesData?.data) {
                this.#vehiclesData = { ...this.#vehiclesData, data };
            }

            this.updateVehiclesData();
        }

        this.ws.onclose = () => {
            // Reinit ws after 3000 seconds
            setTimeout(() => {
                this.initWs();
            }, 3000)
        }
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
            }
        } else {
            bounds = {
                min_lon: belgiumBounds[0],
                min_lat: belgiumBounds[1],
                max_lon: belgiumBounds[2],
                max_lat: belgiumBounds[3]
            }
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
        return this.#stopsData?.data?.features.find(s => s.properties.id === id)
    }

    getVehicleById(id: string) {
        return this.#vehiclesData?.data?.features.find(v => v.properties.id === id);
    }

    getVehicleByTripId(tripId: string) {
        return this.#vehiclesData?.data?.features.find(v => v.properties.trip_id === tripId);
    }

    async loadImages() {
        await this.#loadSvg(this.map, 'arrow-bus', arrowBus);
        await this.#loadSvg(this.map, 'arrow-tram', arrowTram)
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

    focusStop(id: string) {
        this.appParams.delete(AppParams.focusedVehicleId);
        this.appParams.set(AppParams.focusedStopId, id);
    }

    /**
     * Selects a stop for the side panel
     * @param e Click event
     * @returns 
     */
    async selectStop(e: MapMouseEvent, layer: AnyLayer = StopsLayers.Points) {
        if (!this.map) return;
        const feats = this.map.queryRenderedFeatures(e.point, {
            layers: [layer]
        });
        const feat = feats[0];

        if (!feat) return;

        this.focusStop(feat.properties.id);
    }

    focusVehicle(id: string) {
        this.appParams.delete(AppParams.focusedStopId);
        this.appParams.set(AppParams.focusedVehicleId, id);
    }

    /**
     * Selects a vehicle for the side panel
     * @param e The mouse event
     */
    async selectVehicle(e: MapMouseEvent) {
        if (!this.map) return;
        const feats = this.map.queryRenderedFeatures(e.point, {
            layers: [VehiclesLayers.Points]
        });
        const feat = feats[0];

        if (!feat) return;

        const properties = feat.properties as components["schemas"]["GeoJsonFeature_VehiclePointProperties_PointGeometry"]["properties"];

        this.focusVehicle(properties.id);
    }

    updateShape() {
        const source = this.map?.getSource(SourceType.TripShape) as GeoJSONSource | undefined;
        const sourcePoints = this.map?.getSource(SourceType.TripShapeStops) as GeoJSONSource | undefined;

        if (source && sourcePoints && this.focusedVehicle) {
            source.setData(this.focusedVehicle.shape);
            sourcePoints.setData(this.focusedVehicle.shape_points);
        } else if (source && sourcePoints) {
            const emptyGeoJson = { type: "FeatureCollection", features: [] };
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
            })
        }
    }

    focusSelectedVehicle() {
        if (this.focusedVehicle) {
            const { lon, lat } = this.focusedVehicle.props;

            this.map?.easeTo({
                center: [lon, lat],
                zoom: 15
            });
        }
    }

    /**
     * @returns {boolean} True if the stops are loaded
     */
    isStopsLoaded(): boolean {
        return !!this.#stopsData;
    }

    unfocusVehicle() {
        this.appParams.delete(AppParams.focusedVehicleId);
    }
}

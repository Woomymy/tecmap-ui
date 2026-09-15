import type { components, paths } from "$lib/api_schema";
import { apiBaseUrl, belgiumBounds } from "$lib/constants";
import { LayerType, SourceType, StopsLayers, VehiclesLayers } from "$lib/enums";
import type { GeoJSONSource, Map, MapMouseEvent } from "maplibre-gl";
import createClient, { type Client } from "openapi-fetch";
import arrow from '$lib/assets/arrow.svg'
import type { FocusedStop } from "$lib/states";

export class MapState {
    selectedLayer = $state(LayerType.Stops);
    showSidePanel = $state(true);
    focusedStop: FocusedStop = $state({ id: null, details: null, next_busses: null });

    map: Map | undefined = $state.raw();
    #client: Client<paths>;
    ws: WebSocket | undefined;

    showStops = $derived(this.selectedLayer === LayerType.Stops);
    showVehicles = $derived(this.selectedLayer === LayerType.Vehicles);

    #stopsData: Awaited<ReturnType<typeof this.fetchStops>> | undefined = $state();
    #vehiclesData: Awaited<ReturnType<typeof this.fetchVehicles>> | undefined = $state();

    constructor() {
        this.#client = createClient({ baseUrl: apiBaseUrl })
    }

    // Runs on map component mount
    async onMount() {
        // Fetch stops and vehicles data
        await this.loadImages();
        this.#stopsData = await this.fetchStops();
        this.#vehiclesData = await this.fetchVehicles();

        this.updateStopsData();
        this.updateVehiclesData();

        await this.initWs();
        this.initEvents();
    }

    initEvents() {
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
            console.log(this.map);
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

    async loadImages() {
        await this.#loadSvg(this.map, 'arrow', arrow);
    }

    async #loadSvg(map: Map | undefined, name: string, url: string) {
        const res = await fetch(url);
        const svgText = await res.text();

        const img = new Image(512, 512);
        img.onload = () => {
            if (map && !map.getImage(name)) {
                map.addImage(name, img, { sdf: true, pixelRatio: 8 });
            }
        };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    }

    /**
     * Selects a stop for the side panel
     * @param e Click event
     * @returns 
     */
    async selectStop(e: MapMouseEvent) {
        if (!this.map) return;
        const feats = this.map.queryRenderedFeatures(e.point, {
            layers: [StopsLayers.Points]
        });
        const feat = feats[0];

        if (!feat) return;

        const client = createClient<paths>({ baseUrl: apiBaseUrl });
        const stop_id = feat.properties.id;
        const { data, error } = await client.GET("/api/v1/stops/details", {
            params: { query: { stop_id } }
        });

        const { data: next_data, error: next_error } = await client.GET("/api/v1/stops/next_busses", {
            params: { query: { stop_id } }
        });

        if (data) {
            this.focusedStop.id = data.id;
            this.focusedStop.details = data;

            if (next_data) {
                this.focusedStop.next_busses = next_data;
            }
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
}

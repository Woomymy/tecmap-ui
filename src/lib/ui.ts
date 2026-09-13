import type { GeoJSONSource, Map, MapMouseEvent } from "maplibre-gl";
import type { paths } from "./api_schema";
import type { FocusedStop } from "./states";
import createClient from "openapi-fetch";
import { apiBaseUrl } from "./constants";

export async function expandClusters(map: Map | undefined, layerId: string, e: MapMouseEvent) {
    if (!map) return;

    const feats = map.queryRenderedFeatures(e.point, {
        layers: [layerId]
    });
    const feat = feats[0];
    if (!feat) return;

    const cId = feat.properties.cluster_id;
    const zoom = await (map.getSource(feat.source) as GeoJSONSource).getClusterExpansionZoom(cId);

    map.easeTo({
        center: feat.geometry.coordinates,
        zoom
    })
}

export async function selectStop(map: Map | undefined, focusedStop: FocusedStop, layerId: string, e: MapMouseEvent) {
    if (!map) return;
    const feats = map.queryRenderedFeatures(e.point, {
        layers: [layerId]
    });
    const feat = feats[0];
    const properties = feat.properties;

    if (!feat) return;

    const client = createClient<paths>({ baseUrl: apiBaseUrl });
    const stop_id = feat.properties.id;
    const { data, error } = await client.GET("/api/v1/stops/details", {
        params: { query: { stop_id } }
    });
    
    if (data) {
        focusedStop.id = data.id;
        focusedStop.details = data;
    }
}

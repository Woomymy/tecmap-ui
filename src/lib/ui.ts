import type { GeoJSONSource, Map, MapMouseEvent, VisibilitySpecification } from "maplibre-gl";
import type { paths } from "./api_schema";
import type { FocusedStop } from "./states";
import createClient from "openapi-fetch";
import { apiBaseUrl } from "./constants";
import { LayerType, StopsLayers } from "./enums";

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

    const { data: next_data, error: next_error } = await client.GET("/api/v1/stops/next_busses", {
        params: { query: { stop_id } }
    });

    if (data) {
        focusedStop.id = data.id;
        focusedStop.details = data;

        if (next_data) {
            focusedStop.next_busses = next_data;
        }
    }
}

export async function loadSvg(map: Map | undefined, name: string, url: string) {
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

/*
export async function setLayersVisibility(map: Map, layerType: LayerType, visibility: VisibilitySpecification) {
    const targetedLayers: string[] = [];
    if (layerType === LayerType.Stops) {
        targetedLayers.push(...Object.entries(StopsLayers).map((([_k, v], _) => v)))
    }

    for (const layer of targetedLayers) {
        const mapLayer = map.getLayer(layer);
        if (mapLayer) {
            mapLayer.setLayoutProperty('visibility', visibility);
        }
    }
}
*/
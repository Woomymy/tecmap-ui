import type { components, paths } from "./api_schema";

export interface FocusedStop {
    id: string,
    details: components["schemas"]["StopsDetailsResponse"],
    next_busses: components["schemas"]["RealTimeVehicleVisit"][] | null | undefined,
}

export interface FocusedVehicle {
    props: components["schemas"]["GeoJsonFeature_VehiclePointProperties_PointGeometry"]["properties"],
    stops_data: paths["/api/v1/trips/stops"]["get"]["responses"][200]["content"]["application/json"],
    shape: paths["/api/v1/trips/shape"]["get"]["responses"][200]["content"]["application/json"]
    shape_points: { type: string, features: object[] }
}

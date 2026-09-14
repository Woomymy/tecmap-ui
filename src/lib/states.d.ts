import type { components, paths } from "./api_schema";

export interface FocusedStop {
    id: string | null,
    details: components["schemas"]["StopsDetailsResponse"] | null,
    next_busses: components["schemas"]["RealTimeVehicleVisit"][] | null,
}

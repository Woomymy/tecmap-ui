export enum StopsLayers {
    Clusters = "stops-clusters",
    ClustersCountText = "stops-clusters-count-text",
    Points = "stops-points"
}

export enum VehiclesLayers {
    Clusters = "vehicles-clusters",
    ClustersCountText = "vehicles-clusters-count-text",
    Points = "vehicles-points",
    PointsBorders = "vehicles-points-borders",
    PointsText = "vehicles-points-text"
}


export enum LayerType {
    Stops,
    Vehicles
}

export enum StopScheduleRelationship {
    Scheduled = 0,
    Skipped = 1,
    NoData = 2,
    Unscheduled = 3
}

export enum SourceType {
    Stops = "stops",
    Vehicles = "vehicles"
}

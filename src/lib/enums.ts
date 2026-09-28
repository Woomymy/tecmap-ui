export enum LayerType {
  Stops,
  Vehicles
}

export enum SourceType {
  Stops = 'stops',
  Vehicles = 'vehicles',
  TripShape = 'trip-shape',
  TripShapeStops = 'trip-shape-stops'
}

export enum StopsLayers {
  Clusters = 'stops-clusters',
  ClustersCountText = 'stops-clusters-count-text',
  Points = 'stops-points'
}

export enum VehiclesLayers {
  Clusters = 'vehicles-clusters',
  ClustersCountText = 'vehicles-clusters-count-text',
  Points = 'vehicles-points',
  PointsBorders = 'vehicles-points-borders',
  PointsText = 'vehicles-points-text'
}

export enum TripShapeLayers {
  Border = 'trip-shape-border',
  Shape = 'trip-shape',
  StopsPoints = 'trip-shape-stops-points',
  StopsPointsText = 'trip-shape-stops-points-text'
}

export type AnyLayer = StopsLayers | VehiclesLayers | TripShapeLayers;

export enum StopScheduleRelationship {
  Scheduled = 0,
  Skipped = 1,
  NoData = 2,
  Unscheduled = 3
}

/// GTFS Route type (metro, tram, bus)
export enum RouteType {
  Tram,
  Metro,
  Rail,
  Bus,
  Boat,
  CableTram,
  CableCar,
  Funicular,
  TrolleyBus = 11,
  Monorail
}

export enum LocationType {
  StopOrPlatform,
  Station,
  EntranceExit,
  GenericNode,
  BoardingArea
}

export enum AppParams {
  focusedVehicleId = 'focusedVehicleId',
  focusedStopId = 'focusedStopId'
}

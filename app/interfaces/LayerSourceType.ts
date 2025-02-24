export interface LayerSourceBase {
  type?: "arcgis" | "layer" | "geoserver";
  layerUrl: string;
  secure: boolean;
  primary: boolean;
  open?: boolean;
  useRedFolder?: boolean;

  group?: {
    name: string;
    displayName: string;
    visibleLayers: string[];
  };
}

export interface LayerSourceArcGIS extends LayerSourceBase {
  type: "arcgis";
  visibleLayers?: string[];
  descriptionOverride?: string; // "descriptionOverride":"#Category=Labels"
}

export interface LayerSourceLayerBase extends LayerSourceBase {
  type: "layer";
  groups?: string[];
  name?: string;
  layerName?: string;
  index?: number;
  projection?: string;
  tiled?: boolean;
}
export interface LayerSourceLayerWMTS extends LayerSourceLayerBase {
  sourceType: "WMTS";
  source: "WMTS";
}

export interface LayerSourceLayerImageArcGISRest extends LayerSourceBase {
  sourceType: "ImageArcGISRest";
  source: "rest";
}

export interface LayerSourceGeoserver extends LayerSourceBase {
  type?: "geoserver";
  urlType?: "root";
  visibleLayers?: string[];
}

export type LayerSourceType = LayerSourceArcGIS | LayerSourceLayerWMTS | LayerSourceLayerImageArcGISRest | LayerSourceGeoserver;

interface LayerSource {
  layerUrl: string;
  secure: boolean;
  primary: boolean;
  type?: "arcgis" | "layer" | "geoserver";
  open?: boolean;
  groups?: string[];
  group?: {
    name: string;
    displayName: string;
    visibleLayers: string[];
  };
  sourceType?: "WMTS" | "ImageArcGISRest";
  source?: "WMTS" | "rest";
  name?: string;
  layerName?: string;
  tiled?: boolean;
  index?: number;
  projection?: string;
  urlType?: string;
  useRedFolder?: boolean;
  descriptionOverride?: string;
}

export type LayerSourceType = LayerSource;

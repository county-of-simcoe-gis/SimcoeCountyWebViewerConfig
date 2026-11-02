export interface LayerSourceBase {
  type: "arcgis" | "geoserver" | "layer";
  layerUrl: string;
  secure: boolean;
  primary: boolean;
  open?: boolean;
  useRedFolder?: boolean;
  folderColor?: string;
  showAllFields?: boolean;
  group?: {
    name: string;
    displayName: string;
    visibleLayers: string[];
  };
  sourceType?: "WMTS" | "ImageWMS" | "TileWMS" | "TileArcGISRest" | "ImageArcGISRest" | "FeatureArcGISRest" | "XYZ" | "OSM";
  source?: string;
}

export interface LayerSourceArcGIS extends LayerSourceBase {
  type: "arcgis";
  appToken?: boolean;
  visibleLayers?: string[];
  descriptionOverride?: string;
}

export interface LayerSourceLayerBase extends LayerSourceBase {
  type: "layer";
  groups?: string[];
  name?: string;
  layerName?: string;
  index?: number;
  projection?: string;
  tiled?: boolean;
  legendUrl?: string;
}

export interface LayerSourceLayerWMTS extends LayerSourceLayerBase {
  sourceType: "WMTS";
  source: "WMTS";
}

export interface LayerSourceLayerImageArcGISRest extends LayerSourceLayerBase {
  sourceType: "ImageArcGISRest";
  appToken?: boolean;
  source: "rest";
}

export interface LayerSourceLayerFeatureArcGISRest extends LayerSourceLayerBase {
  sourceType: "FeatureArcGISRest";
  appToken?: boolean;
  source: "rest";
  labelField?: string;
}

export interface LayerSourceLayerImageWMS extends LayerSourceLayerBase {
  sourceType: "ImageWMS";
  source: "WMS";
}

export interface LayerSourceLayerTileWMS extends LayerSourceLayerBase {
  sourceType: "TileWMS";
  source: "WMS";
}

export interface LayerSourceLayerXYZ extends LayerSourceLayerBase {
  sourceType: "XYZ";
  source: "XYZ";
}

export interface LayerSourceLayerOSM extends LayerSourceLayerBase {
  sourceType: "OSM";
  source: "OSM";
}

export interface LayerSourceGeoserver extends LayerSourceBase {
  type: "geoserver";
  urlType?: "root" | "group";
  visibleLayers?: string[];
}

export type LayerSourceType =
  | LayerSourceArcGIS
  | LayerSourceGeoserver
  | LayerSourceLayerWMTS
  | LayerSourceLayerImageArcGISRest
  | LayerSourceLayerFeatureArcGISRest
  | LayerSourceLayerImageWMS
  | LayerSourceLayerTileWMS
  | LayerSourceLayerXYZ
  | LayerSourceLayerOSM;

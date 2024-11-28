interface BaseLayerConfig {
  layerName: string;
  visible?: boolean;
  group?: string;
  combine?: boolean;
  projection?: string;
  source?: string;
}

interface OSMConfig extends BaseLayerConfig {
  sourceType: "OSM";
}

interface WMTSConfig extends BaseLayerConfig {
  sourceType: "WMTS";
  url: string;
  layer: string;
  matrixSet?: string;
}

interface VectorTileConfig extends BaseLayerConfig {
  sourceType: "VectorTile";
  url: string;
  minZoom?: number;
  maxZoom?: number;
  rootPath?: string;
  spritePath?: string;
  pngPath?: string;
  name?: string;
}

interface XYZConfig extends BaseLayerConfig {
  sourceType: "XYZ";
  tiled?: boolean;
  url: string;
  name?: string;
}
interface ImageWMSConfig extends BaseLayerConfig {
  sourceType: "ImageWMS";
  url: string;
  layer: string;
}

interface GroupLayerConfig extends BaseLayerConfig {
  sourceType: "LayerGroup";
  layers?: LayerConfig[];
}

export type LayerConfig = OSMConfig | WMTSConfig | VectorTileConfig | XYZConfig | ImageWMSConfig | GroupLayerConfig;

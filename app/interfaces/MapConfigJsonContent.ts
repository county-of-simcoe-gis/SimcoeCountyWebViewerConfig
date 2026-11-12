interface MainSidebarItems {
  hideTools: boolean;
  hideThemes: boolean;
  hideLayers: boolean;
  hideMyMaps: boolean;
  hideReports: boolean;
  tools?: {
    title: string;
  };
  themes?: {
    title: string;
  };
}

interface SearchConfig {
  hideSearch: boolean;
  placeHolder: string;
  hideTypes: boolean;
  defaultSearchType: {
    label: string;
    value: string;
  };
}

interface ImageryService {
  url: string;
  name: string;
  fullExtent: [number, number, number, number];
  type: string;
}

interface TopoService {
  url: string;
  name: string;
  fullExtent: [number, number, number, number];
  type: string;
}

interface BaseMapServices {
  imageryServices: ImageryService[];
  topoServices: TopoService[];
  defaultImageryName?: string;
}

interface SidebarToolComponent {
  id: number;
  name: string;
  componentName: string;
  description: string;
  config?: {
    mapTitle?: string;
  };
}

interface SidebarThemeComponent {
  id: number;
  name: string;
  componentName: string;
  description: string;
  enabled: boolean;
}

interface Source {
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
  sourceType?: "WMTS" | "ImageArcGISRest" | "FeatureArcGISRest";
  source?: "WMTS" | "rest";
  name?: string;
  layerName?: string;
  tiled?: boolean;
  index?: number;
  projection?: string;
  urlType?: string;
  legendUrl?: string;
  labelField?: string;
}

interface Controls {
  rotate: boolean;
  fullScreen: boolean;
  zoomInOut: boolean;
  currentLocation: boolean;
  followLocation: boolean;
  zoomExtent: boolean;
  scale: boolean;
  scaleLine: boolean;
  basemap: boolean;
  gitHubButton: boolean;
  scaleSelector: boolean;
  showGrid: boolean;
  extentHistory: boolean;
}

interface RightClickMenuVisibility {
  basic_mode: boolean;
  property_click: boolean;
  add_mymaps: boolean;
  save_map_extent: boolean;
  report_problem: boolean;
  identify: boolean;
  google_maps: boolean;
  more: boolean;
}

interface DrawingOptionsToolsMenuVisibility {
  feature_report: boolean;
  buffer: boolean;
  measure: boolean;
  symbolizer: boolean;
  zoomto: boolean;
  delete: boolean;
  geometry: boolean;
  export: boolean;
  export_kml: boolean;
  export_esrijson: boolean;
  export_geojson: boolean;
  report_problem: boolean;
  identify: boolean;
}

interface MapConfigDetails {
  title?: string;
  name?: string;
  tocType?: "FOLDER" | "LIST";
  defaultZoom?: number;
  municipality?: string;
  viewerMode?: string;
  centerCoords?: [number, number];
  extent?: [number, number, number, number];
  default_group?: string;
  default_theme?: string;
  default_tool?: string;
  feedback_contact?: string;
  printLogo?: string;
  headerLogoImageName?: string;
  splashLogoImageName?: string;
  showWhatsNewPopupOnStartup?: boolean;
  disableRightClickMenu?: boolean;
  mainSidebarItems?: MainSidebarItems;
  search?: SearchConfig;
  baseMapServices?: BaseMapServices;
  sidebarToolComponents?: SidebarToolComponent[];
  sidebarThemeComponents?: SidebarThemeComponent[];
  sources?: Source[];
  controls?: Controls;
  rightClickMenuVisibility?: RightClickMenuVisibility;
  drawingOptionsToolsMenuVisibility?: DrawingOptionsToolsMenuVisibility;
  toc?: {
    sources: Source[];
  };
}

// Exporting all interfaces
export type {
  MainSidebarItems,
  SearchConfig,
  ImageryService,
  BaseMapServices,
  SidebarToolComponent,
  SidebarThemeComponent,
  Source,
  Controls,
  RightClickMenuVisibility,
  DrawingOptionsToolsMenuVisibility,
  MapConfigDetails,
};

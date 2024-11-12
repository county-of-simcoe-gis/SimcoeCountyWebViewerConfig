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

interface BaseMapServices {
  imageryServices: ImageryService[];
}

interface SidebarToolComponent {
  id: number;
  name: string;
  config?: {
    mapTitle?: string;
  };
}

interface SidebarThemeComponent {
  id: number;
  name?: string;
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
  sourceType?: "WMTS" | "ImageArcGISRest";
  source?: "WMTS" | "rest";
  name?: string;
  layerName?: string;
  tiled?: boolean;
  index?: number;
  projection?: string;
  urlType?: string;
}

interface MapConfigDetails {
  title?: string;
  name?: string;
  defaultZoom?: number;
  zoom_level?: number;
  municipality?: string;
  viewerMode?: string;
  centerCoords?: [number, number];
  center?: string;
  extent?: [number, number, number, number];
  default_toc_style?: "FOLDER" | "LIST";
  default_theme?: string;
  feedback_contact?: string;
  printLogo?: string;
  headerLogoImageName?: string;
  showWhatsNewPopupOnStartup?: boolean;
  disableRightClickMenu?: boolean;
  mainSidebarItems?: MainSidebarItems;
  search?: SearchConfig;
  baseMapServices?: BaseMapServices;
  sidebarToolComponents?: SidebarToolComponent[];
  sidebarThemeComponents: SidebarThemeComponent[];
  sources: Source[];
  default_group?: string;
}

// Exporting all interfaces
export type { MainSidebarItems, SearchConfig, ImageryService, BaseMapServices, SidebarToolComponent, SidebarThemeComponent, Source, MapConfigDetails };

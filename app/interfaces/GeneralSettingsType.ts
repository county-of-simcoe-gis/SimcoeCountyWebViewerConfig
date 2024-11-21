interface GeneralSettings {
  title?: string;
  name?: string;
  defaultZoom?: number;
  municipality?: string;
  viewerMode?: string;
  centerCoords?: [number, number];
  extent?: [number, number, number, number];
  feedback_contact?: string;
  headerLogoImageName?: string;
  showWhatsNewPopupOnStartup?: boolean;
  disableRightClickMenu?: boolean;
  controls?: {
    rotate: boolean;
    fullScreen: boolean;
    zoomInOut: boolean;
    currentLocation: boolean;
    zoomExtent: boolean;
    scale: boolean;
    scaleLine: boolean;
    basemap: boolean;
    gitHubButton: boolean;
    scaleSelector: boolean;
  };
  rightClickMenuVisibility?: {
    basic_mode: boolean;
    property_click: boolean;
    add_mymaps: boolean;
    save_map_extent: boolean;
    report_problem: boolean;
    identify: boolean;
    google_maps: boolean;
    more: boolean;
  };
}

export type GeneralSettingsType = GeneralSettings;

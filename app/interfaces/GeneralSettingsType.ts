interface GeneralSettings {
  favicon?: string;
  title?: string;
  defaultZoom?: number;
  viewerMode?: "basic" | "advanced";
  centerCoords?: [number, number];
  showHelpButtonInsteadOfFeedback?: boolean;
  helpUrl?: string;
  feedback_contact?: string;
  feedbackUrl?: string;
  headerLogoImageName?: string;
  splashLogoImageName?: string;
  showWhatsNewPopupOnStartup?: boolean;
  whatsNewUrl?: string;
  showTermsOnStartup?: boolean;
  termsUrl?: string;
  showFeedbackMessageOnStartup?: boolean;
  leftClickIdentify?: boolean;
  allowIdentifyExport?: boolean;
  maxZoom?: number;
  showFloatingMenuHeader?: boolean;
  controls?: {
    rotate?: boolean;
    fullScreen?: boolean;
    zoomInOut?: boolean;
    currentLocation?: boolean;
    followLocation?: boolean;
    zoomExtent?: boolean;
    scale?: boolean;
    scaleLine?: boolean;
    basemap?: boolean;
    gitHubButton?: boolean;
    scaleSelector?: boolean;
    showGrid?: boolean;
    extentHistory?: boolean;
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

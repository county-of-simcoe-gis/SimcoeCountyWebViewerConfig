interface MyMapSettings {
  hideMyMaps: boolean;
  mailingLabelUsePartnerData?: boolean;
  drawingOptionsToolsMenuVisibility: {
    "sc-floating-menu-feature-report": boolean;
    "sc-floating-menu-buffer": boolean;
    "sc-floating-menu-measure": boolean;
    "sc-floating-menu-symbolizer": boolean;
    "sc-floating-menu-zoomto": boolean;
    "sc-floating-menu-delete": boolean;
    "sc-floating-menu-geometry": boolean;
    "sc-floating-menu-export": boolean;
    "sc-floating-menu-export-to-kml": boolean;
    "sc-floating-menu-export-to-esrijson": boolean;
    "sc-floating-menu-export-to-geojson": boolean;
    "sc-floating-menu-report-problem": boolean;
    "sc-floating-menu-identify": boolean;
  };
}

export type MyMapSettingsType = MyMapSettings;

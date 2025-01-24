interface MyMapSettings {
  hideMyMaps: boolean;

  // feature_report: boolean;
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
  mailingLabelUsePartnerData: true;
}

export type MyMapSettingsType = MyMapSettings;

// Imagery service interface
export interface BasemapImageryService {
  url: string;
  name: string;
  fullExtent: [number, number, number, number];
  type: string;
}

// Basemap source combines all types
export interface BasemapSourceType {
  defaultButton?: string;
  defaultImageryName?: string;
  imageryServices?: BasemapImageryService[];
}

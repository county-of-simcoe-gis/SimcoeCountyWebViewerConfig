// Basic map layer interface
interface MapLayer {
  url: string;
  type: string;
  fullExtent?: [number, number, number, number];
  isOverlay?: boolean;
  rootPath?: string;
  minZoom?: number;
  maxZoom?: number;
  excludePrint?: boolean;
}

// Imagery service interface
export interface BasemapImageryService {
  url: string;
  name: string;
  fullExtent: [number, number, number, number];
  type: string;
}

// Special service interface (street, bathymetry)
export interface SpecialService {
  url: string;
  fullExtent: [number, number, number, number];
}

// Topo service interface
export interface TopoService {
  name: string;
  image: string;
  index: number;
  layers: MapLayer[];
}

// Basemap source combines all types
export interface BasemapSourceType {
  defaultButton?: string;
  streetService?: SpecialService;
  bathymetryService?: SpecialService;
  worldImageryService?: string;
  topoServices?: TopoService[];
  imageryServices?: BasemapImageryService[];
}

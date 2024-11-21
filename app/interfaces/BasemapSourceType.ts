interface BasemapSource {
  url: string;
  name: string;
  fullExtent: [number, number, number, number];
  type: string;
}

export type BasemapSourceType = BasemapSource;

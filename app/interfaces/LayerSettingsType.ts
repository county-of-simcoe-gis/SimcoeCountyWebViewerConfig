import { LayerSourceType } from "./LayerSourceType";

interface LayerSettings {
  hideLayers: boolean;
  tocType?: "FOLDER" | "LIST";

  sources?: LayerSourceType[];
  toc?: {
    sources: LayerSourceType[];
  };
}

export type LayerSettingsType = LayerSettings;

import { LayerSourceType } from "./LayerSourceType";

interface LayerSettings {
  hideLayers?: boolean;
  tocType?: "FOLDER" | "LIST";
  defaultGroup?: string;
  sources?: LayerSourceType[];
  toc?: {
    helpLink?: string;
  };
}
export type LayerSettingsType = LayerSettings;

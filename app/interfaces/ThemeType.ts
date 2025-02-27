import { ThemeCommercialRealEstateType } from "./ThemeCommercialRealEstateType";
import { ThemeZoningType } from "./ThemeZoningType";
import { ThemeAvlType } from "./ThemeAvlType";

export interface ThemeType {
  id: number;
  componentName: string;
  disable: boolean;
  // Optional properties that might be used elsewhere
  name?: string;
  description?: string;
  imageName?: string;
  secure?: boolean;
  hideHeader?: boolean;
  title?: string;
  config?: ThemeCommercialRealEstateType | ThemeZoningType | ThemeAvlType;
}

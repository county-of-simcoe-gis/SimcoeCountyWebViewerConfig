import { ThemeType } from "./ThemeType";
interface ThemeSettings {
  hideThemes: boolean;
  default_theme?: string;

  themes?: {
    title: string;
  };
  sidebarThemeComponents?: ThemeType[];
}

export type ThemeSettingsType = ThemeSettings;

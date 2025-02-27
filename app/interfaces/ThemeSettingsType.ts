import { ThemeType } from "./ThemeType";
interface ThemeSettings {
  hideThemes: boolean;
  default_theme?: string;
  title: string;
  sidebarThemeComponents?: ThemeType[];
}

export type ThemeSettingsType = ThemeSettings;

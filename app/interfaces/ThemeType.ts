interface Theme {
  id: number;
  name?: string;
  componentName?: string;
  description?: string;
  enabled: boolean;
  imageName?: string;
  secure?: boolean;
  hideHeader?: boolean;
  title?: string;
}
export type ThemeType = Theme;

import { GeneralSettingsType } from "./GeneralSettingsType";
import { LayerSettingsType } from "./LayerSettingsType";
import { SearchSettingsType } from "./SearchSettingsType";
import { ToolSettingsType } from "./ToolSettingsType";
import { MyMapSettingsType } from "./MyMapSettingsType";
import { ThemeSettingsType } from "./ThemeSettingsType";
import { ReportSettingsType } from "./ReportSettingsType";
import { BasemapSettingsType } from "./BasemapSettingsType";
import { SecuritySettingsType } from "./SecuritySettingsType";

interface Settings {
  General: GeneralSettingsType;
  Layers: LayerSettingsType;
  Search: SearchSettingsType;
  Tools: ToolSettingsType;
  MyMaps: MyMapSettingsType;
  Themes: ThemeSettingsType;
  Reports: ReportSettingsType;
  Basemaps: BasemapSettingsType;
  Security: SecuritySettingsType;
}

export type SettingsType = Settings;

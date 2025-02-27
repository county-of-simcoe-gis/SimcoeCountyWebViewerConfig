import { ToolType } from "./ToolType";
interface ToolSettings {
  hideTools: boolean;
  default_tool?: string;
  title: string;
  sidebarToolComponents?: ToolType[] ;

}

export type ToolSettingsType = ToolSettings;

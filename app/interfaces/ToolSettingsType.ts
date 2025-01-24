import { ToolPrintType } from "./ToolPrintType";
import { ToolType } from "./ToolType";
interface ToolSettings {
  hideTools: boolean;
  default_tool?: string;
  tools?: {
    title: string;
  };
  sidebarToolComponents?: ToolType[] | ToolPrintType[];
}

export type ToolSettingsType = ToolSettings;

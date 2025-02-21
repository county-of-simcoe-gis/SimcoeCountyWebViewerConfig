// import { ToolPrintType } from "./ToolPrintType";
import { ToolType } from "./ToolType";
interface ToolSettings {
  hideTools: boolean;
  default_tool?: string;
  title: string;
  // tools?: { // Top level Tool Tab Name
    
  // };
  sidebarToolComponents?: ToolType[] ;

}

export type ToolSettingsType = ToolSettings;

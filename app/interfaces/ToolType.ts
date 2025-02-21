import { ToolPrintType } from "./ToolPrintType";

interface Tool {
  id: number;
  name: string;
  componentName: string;
  description: string;
  config?: ToolPrintType;
  disable: boolean;
}

// Add this new interface for updates
interface ToolUpdate {
  id: number;
  componentName: string;
  disable: boolean;
}

export interface ToolSettings {
  title: string;
  hideTools?: boolean;
  default_tool?: string;
  sidebarToolComponents?: ToolUpdate[];  // Change this to ToolUpdate
}

export type ToolType = Tool;
export type ToolUpdateType = ToolUpdate;  // Export the new type

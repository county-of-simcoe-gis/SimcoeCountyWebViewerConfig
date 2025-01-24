import { ToolType } from "./ToolType";

interface PrintTool extends ToolType {
  config?: {
    mapTitle?: string;
    printLogo?: string;
    printUrl?: string;
  };
}

export type ToolPrintType = PrintTool;

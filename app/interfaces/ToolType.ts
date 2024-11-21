interface Tool {
  id: number;
  name: string;
  componentName: string;
  description: string;
  config?: {
    mapTitle?: string;
  };
}

export type ToolType = Tool;

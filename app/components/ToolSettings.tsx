import React, { useState } from "react";
import { ToolSettingsType } from "@/interfaces/ToolSettingsType";

interface ToolSettingsProps {
  settings: ToolSettingsType;
}

const ToolSettings: React.FC<ToolSettingsProps> = ({ settings }) => {
  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="mb-4">
        <label className="flex items-center">
          <input type="checkbox" checked={settings?.hideTools} />
          <span className="ml-2">Hide Tools</span>
        </label>
      </div>
      <div className="mb-4">
        <label className="block mb-1">Default Tool</label>
        <input type="text" className="input input-bordered w-full" value={settings?.default_tool || ""} placeholder="Default Tool" />
      </div>
      <ul className="space-y-4">
        {settings?.sidebarToolComponents?.map((tool) => (
          <li key={tool.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={tool.name || ""} placeholder="Name" />
            <input type="text" className="input input-bordered w-full mx-2" value={tool.componentName || ""} placeholder="Component Name" />
            <input type="text" className="input input-bordered w-full ml-2" value={tool.description || ""} placeholder="Description" />
            <div className="flex space-x-2">
              <button className="btn btn-primary">Edit</button>
              <button className="btn btn-error">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ToolSettings;

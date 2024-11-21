import React, { useState } from "react";
import { MapConfigDetails, SidebarToolComponent } from "@/interfaces/MapConfigDetails";
import { ToolSettingsType } from "@/interfaces/ToolSettingsType";

interface ToolSettingsProps {
  editableConfig: ToolSettingsType;
  handleConfigChange: (field: string, value: ToolSettingsType) => void;
}

const ToolSettings: React.FC<ToolSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [editedItems, setEditedItems] = useState<SidebarToolComponent[]>(editableConfig.sidebarToolComponents || []);
  const [hideTools, setHideTools] = useState<boolean>(editableConfig.hideTools);
  const [defaultTool, setDefaultTool] = useState<string | undefined>(editableConfig.default_tool);

  const handleToolChange = (index: number, field: keyof SidebarToolComponent, value: SidebarToolComponent[keyof SidebarToolComponent]) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedItems(newItems);
    handleConfigChange("sidebarToolComponents", newItems);
  };

  const handleDeleteTool = (index: number) => {
    const newItems = editedItems.filter((_, i) => i !== index);
    setEditedItems(newItems);
    handleConfigChange("sidebarToolComponents", newItems);
  };

  const handleHideToolsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHideTools(e.target.checked);
    handleConfigChange("hideTools", e.target.checked);
  };

  const handleDefaultToolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDefaultTool(e.target.value);
    handleConfigChange("default_tool", e.target.value);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Tools</h2>
      <div className="mb-4">
        <label className="flex items-center">
          <input type="checkbox" checked={hideTools} onChange={handleHideToolsChange} />
          <span className="ml-2">Hide Tools</span>
        </label>
      </div>
      <div className="mb-4">
        <label className="block mb-1">Default Tool</label>
        <input type="text" className="input input-bordered w-full" value={defaultTool || ""} onChange={handleDefaultToolChange} placeholder="Default Tool" />
      </div>
      <ul className="space-y-4">
        {editedItems.map((item, index) => (
          <li key={item.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={item.name || ""} onChange={(e) => handleToolChange(index, "name", e.target.value)} placeholder="Name" />
            <input
              type="text"
              className="input input-bordered w-full mx-2"
              value={item.componentName || ""}
              onChange={(e) => handleToolChange(index, "componentName", e.target.value)}
              placeholder="Component Name"
            />
            <input
              type="text"
              className="input input-bordered w-full ml-2"
              value={item.description || ""}
              onChange={(e) => handleToolChange(index, "description", e.target.value)}
              placeholder="Description"
            />
            <div className="flex space-x-2">
              <button className="btn btn-primary" onClick={() => handleToolChange(index, "name", item.name)}>
                Edit
              </button>
              <button className="btn btn-error" onClick={() => handleDeleteTool(index)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ToolSettings;

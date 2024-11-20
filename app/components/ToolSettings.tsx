import React, { useState } from "react";
import { MapConfigDetails, SidebarToolComponent } from "@/interfaces/MapConfigDetails";

interface ToolSettingsProps {
  editableConfig: MapConfigDetails;
  handleConfigChange: (field: string, value: SidebarToolComponent[]) => void;
}

const ToolSettings: React.FC<ToolSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [editedItems, setEditedItems] = useState<SidebarToolComponent[]>(editableConfig.sidebarToolComponents || []);

  const handleToolChange = (index: number, field: keyof SidebarToolComponent, value: SidebarToolComponent[keyof SidebarToolComponent]) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedItems(newItems);
    handleConfigChange("sidebarToolComponents", newItems);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Tools</h2>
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
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ToolSettings;

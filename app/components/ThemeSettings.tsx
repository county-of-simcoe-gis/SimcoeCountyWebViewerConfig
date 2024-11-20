import React, { useState } from "react";
import { MapConfigDetails, SidebarThemeComponent } from "@/interfaces/MapConfigDetails";
// import { sidebarThemeComponents } from "@/interfaces/MapConfigDetails";

interface ThemeSettingsProps {
  editableConfig: MapConfigDetails;
  handleConfigChange: (field: string, value: SidebarThemeComponent[]) => void;
}

const ThemeSettings: React.FC<ThemeSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [editedItems, setEditedItems] = useState<SidebarThemeComponent[]>(editableConfig.sidebarThemeComponents || []);

  const handleThemeChange = (index: number, field: keyof SidebarThemeComponent, value: SidebarThemeComponent[keyof SidebarThemeComponent]) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedItems(newItems);
    handleConfigChange("sidebarThemeComponents", newItems);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Themes</h2>
      <ul className="space-y-4">
        {editedItems.map((item, index) => (
          <li key={item.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={item.name || ""} onChange={(e) => handleThemeChange(index, "name", e.target.value)} placeholder="Name" />
            <label className="flex items-center">
              <input type="checkbox" className="checkbox" checked={item.enabled} onChange={(e) => handleThemeChange(index, "enabled", e.target.checked)} />
              <span className="ml-2">Enabled</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ThemeSettings;

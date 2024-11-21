import React, { useState } from "react";
import { MapConfigDetails, SidebarThemeComponent } from "@/interfaces/MapConfigDetails";
import { ThemeSettingsType } from "@/interfaces/ThemeSettingsType";
import { ThemeType } from "@/interfaces/ThemeType";

interface ThemeSettingsProps {
  editableConfig: ThemeSettingsType;
  handleConfigChange: (field: string, value: ThemeSettingsType) => void;
}

const ThemeSettings: React.FC<ThemeSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [editedItems, setEditedItems] = useState<ThemeType[]>(editableConfig.sidebarThemeComponents || []);
  const [hideThemes, setHideThemes] = useState<boolean>(editableConfig.hideThemes || false);
  const [defaultTheme, setDefaultTheme] = useState<string | undefined>(editableConfig.default_theme);

  const handleThemeChange = (index: number, field: keyof ThemeType, value: ThemeType[keyof ThemeType]) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedItems(newItems);
    handleConfigChange("sidebarThemeComponents", newItems);
  };

  const handleHideThemesChange = (value: boolean) => {
    setHideThemes(value);
    handleConfigChange("hideThemes", value);
  };

  const handleDefaultThemeChange = (value: string) => {
    setDefaultTheme(value);
    handleConfigChange("default_theme", value);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Themes</h2>
      <div className="mb-4">
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={hideThemes} onChange={(e) => handleHideThemesChange(e.target.checked)} />
          <span className="ml-2">Hide Themes</span>
        </label>
      </div>
      <div className="mb-4">
        <label className="block mb-2">Default Theme</label>
        <input type="text" className="input input-bordered w-full" value={defaultTheme || ""} onChange={(e) => handleDefaultThemeChange(e.target.value)} placeholder="Default Theme" />
      </div>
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

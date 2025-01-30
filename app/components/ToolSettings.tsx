import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

const ToolSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();

  const handleToolChange = (field: string, value: string | boolean) => {
    const updatedSettings: SettingsType = {
      ...settings!,
      Tools: {
        ...settings!.Tools,
        hideTools: field === "hideTools" ? (value as boolean) : settings!.Tools.hideTools ?? false,
        [field]: value,
      },
      General: settings!.General,
      Layers: settings!.Layers,
      Search: settings!.Search,
      MyMaps: settings!.MyMaps,
      Themes: settings!.Themes,
      Reports: settings!.Reports,
      Basemaps: settings!.Basemaps,
      Security: settings!.Security,
    } as SettingsType;
    handleChange(updatedSettings);
  };

  const handleToolComponentChange = (index: number, field: string, value: string) => {
    const updatedComponents = [...(settings?.Tools.sidebarToolComponents || [])];
    updatedComponents[index] = {
      ...updatedComponents[index],
      [field]: value,
    };

    const updatedSettings = {
      ...settings!,
      Tools: {
        ...settings?.Tools,
        sidebarToolComponents: updatedComponents,
      },
    } as SettingsType;
    handleChange(updatedSettings);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="mb-4">
        <label className="flex items-center">
          <input type="checkbox" checked={settings?.Tools.hideTools} onChange={(e) => handleToolChange("hideTools", e.target.checked)} />
          <span className="ml-2">Hide Tools</span>
        </label>
      </div>
      <div className="mb-4">
        <label className="block mb-1">Default Tool</label>
        <input
          type="text"
          className="input input-bordered w-full"
          value={settings?.Tools.default_tool || ""}
          onChange={(e) => handleToolChange("default_tool", e.target.value)}
          placeholder="Default Tool"
        />
      </div>
      <ul className="space-y-4">
        {settings?.Tools.sidebarToolComponents?.map((tool, index) => (
          <li key={tool.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={tool.name || ""} onChange={(e) => handleToolComponentChange(index, "name", e.target.value)} placeholder="Name" />
            <input
              type="text"
              className="input input-bordered w-full mx-2"
              value={tool.componentName || ""}
              onChange={(e) => handleToolComponentChange(index, "componentName", e.target.value)}
              placeholder="Component Name"
            />
            <input
              type="text"
              className="input input-bordered w-full ml-2"
              value={tool.description || ""}
              onChange={(e) => handleToolComponentChange(index, "description", e.target.value)}
              placeholder="Description"
            />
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

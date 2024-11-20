import React, { useState } from "react";
import { MapConfigDetails, MainSidebarItems } from "@/interfaces/MapConfigDetails";

interface SidebarSettingsProps {
  editableConfig: MapConfigDetails;
  handleConfigChange: (field: "mainSidebarItems", value: MainSidebarItems) => void;
}

const SidebarSettings: React.FC<SidebarSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [sidebarItems, setSidebarItems] = useState<MainSidebarItems>(editableConfig.mainSidebarItems!);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof MainSidebarItems) => {
    const updatedItems = { ...sidebarItems, [key]: e.target.checked };
    setSidebarItems(updatedItems);
    handleConfigChange("mainSidebarItems", updatedItems);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="space-y-4">
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={sidebarItems?.hideTools} onChange={(e) => handleChange(e, "hideTools")} />
          <span className="ml-2">Hide Tools</span>
        </label>
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={sidebarItems?.hideThemes} onChange={(e) => handleChange(e, "hideThemes")} />
          <span className="ml-2">Hide Themes</span>
        </label>
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={sidebarItems?.hideLayers} onChange={(e) => handleChange(e, "hideLayers")} />
          <span className="ml-2">Hide Layers</span>
        </label>
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={sidebarItems?.hideMyMaps} onChange={(e) => handleChange(e, "hideMyMaps")} />
          <span className="ml-2">Hide My Maps</span>
        </label>
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={sidebarItems?.hideReports} onChange={(e) => handleChange(e, "hideReports")} />
          <span className="ml-2">Hide Reports</span>
        </label>
      </div>
    </div>
  );
};

export default SidebarSettings;

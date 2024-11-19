import React, { useState } from "react";
import { MapConfigDetails, MainSidebarItems } from "@/interfaces/MapConfigJsonContent";

const SidebarConfig: React.FC<{ config: MapConfigDetails }> = ({ config }) => {
  const [sidebarItems, setSidebarItems] = useState<MainSidebarItems>(config.mainSidebarItems!);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof typeof sidebarItems) => {
    setSidebarItems({ ...sidebarItems, [key]: e.target.checked });
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Sidebar Configuration</h2>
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
        {/* Add more fields for tools and themes if necessary */}
      </div>
    </div>
  );
};

export default SidebarConfig;

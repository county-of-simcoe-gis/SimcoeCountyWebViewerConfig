import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import SidebarConfig from "./SidebarConfig";
import SidebarThemeEditor from "./SidebarThemeEditor";
import SidebarToolEditor from "./SidebarToolEditor";
import SourceEditor from "./SourceEditor";
import BaseMapServicesEditor from "./BaseMapServicesEditor";
import SearchConfigEditor from "./SearchConfigEditor";
import { SidebarThemeComponent, SidebarToolComponent, Source, BaseMapServices, SearchConfig } from "@/interfaces/MapConfigDetails";
import { v4 as uuidv4 } from "uuid";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig }) => {
  const config = JSON.parse(mapConfig.json);
  console.log(config);

  const [sidebarThemes, setSidebarThemes] = useState<SidebarThemeComponent[]>(config.sidebarThemeComponents || []);
  const [sidebarTools, setSidebarTools] = useState<SidebarToolComponent[]>(config.sidebarToolComponents || []);
  const [sources, setSources] = useState<Source[]>(config.sources || []);
  const [baseMapServices, setBaseMapServices] = useState<BaseMapServices>(config.baseMapServices || { imageryServices: [] });
  const [searchConfig, setSearchConfig] = useState<SearchConfig>(
    config.search || {
      placeHolder: "",
      hideTypes: false,
      defaultSearchType: {
        label: "",
        value: "",
      },
    }
  );

  const handleUpdateSidebarThemes = (updatedItems: SidebarThemeComponent[]) => {
    setSidebarThemes(updatedItems);
  };

  const handleUpdateSidebarTools = (updatedTools: SidebarToolComponent[]) => {
    setSidebarTools(updatedTools);
  };

  const handleUpdateSources = (updatedSources: Source[]) => {
    setSources(updatedSources);
  };

  const handleUpdateBaseMapServices = (updatedServices: BaseMapServices) => {
    setBaseMapServices(updatedServices);
  };

  const handleUpdateSearchConfig = (updatedConfig: SearchConfig) => {
    setSearchConfig(updatedConfig);
  };

  const renderValue = (value: any, level: number = 0): JSX.Element => {
    const indentStyle = { marginLeft: `${level * 20}px` };

    if (Array.isArray(value)) {
      return (
        <ul className="config-list" style={indentStyle}>
          {value.map((item, index) => (
            <li key={index} className="config-list-item">
              {renderValue(item, level + 1)}
            </li>
          ))}
        </ul>
      );
    } else if (typeof value === "object" && value !== null) {
      return (
        <ul className="config-list" style={indentStyle}>
          {Object.entries(value).map(([key, val]) => (
            <li key={key} className="config-list-item">
              <strong>{key}:</strong> {renderValue(val, level + 1)}
            </li>
          ))}
        </ul>
      );
    } else {
      return <span style={indentStyle}>{JSON.stringify(value)}</span>;
    }
  };

  return (
    <div className="p-4 bg-base-200">
      <h1 className="text-2xl font-bold mb-4">Configuration Details</h1>
      <SidebarConfig config={config} />
      <SidebarThemeEditor items={sidebarThemes} onUpdate={handleUpdateSidebarThemes} />
      <SidebarToolEditor tools={sidebarTools} onUpdate={handleUpdateSidebarTools} />
      <h2 className="text-xl font-semibold mt-6">Sources</h2>
      {sources.map((source) => (
        <SourceEditor key={uuidv4()} source={source} onUpdate={handleUpdateSources} />
      ))}
      <h2 className="text-xl font-semibold mt-6">Base Map Services</h2>
      <BaseMapServicesEditor baseMapServices={baseMapServices} onUpdate={handleUpdateBaseMapServices} />
      <h2 className="text-xl font-semibold mt-6">Search Configuration</h2>
      <SearchConfigEditor searchConfig={searchConfig} onUpdate={handleUpdateSearchConfig} />
      <ul className="config-list mt-4">
        {Object.entries(config).map(([key, value]) => (
          <li key={key} className="config-list-item mb-2">
            <strong className="font-medium">{key}:</strong> {renderValue(value)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MapConfig;

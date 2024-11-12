import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import SidebarConfig from "./SidebarConfig";
import SidebarThemeEditor from "./SidebarThemeEditor";
import SidebarToolEditor from "./SidebarToolEditor";
import SourceEditor from "./SourceEditor";
import BaseMapServicesEditor from "./BaseMapServicesEditor";
import SearchConfigEditor from "./SearchConfigEditor";
import JSONViewer from "./JSONViewer";
import { SidebarThemeComponent, SidebarToolComponent, Source, BaseMapServices, SearchConfig } from "@/interfaces/MapConfigDetails";
import { v4 as uuidv4 } from "uuid";
import CollapsiblePanel from "./CollapsiblePanel";
import JSONEditor from "./JSONEditor";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig }) => {
  const config = JSON.parse(mapConfig.json);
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

  const handleUpdateJson = (updatedJson: object) => {
    console.log("Updated JSON:", updatedJson);
  };

  return (
    <div className="p-4 bg-base-200">
      <h1 className="text-2xl font-bold mb-4">Map Name: {mapConfig.name}</h1>
      <CollapsiblePanel title={"Sidebar"} defaultOpen={false}>
        <SidebarConfig config={config} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"Themes"} defaultOpen={false}>
        <SidebarThemeEditor items={sidebarThemes} onUpdate={handleUpdateSidebarThemes} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"Tools"} defaultOpen={false}>
        <SidebarToolEditor tools={sidebarTools} onUpdate={handleUpdateSidebarTools} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"Sources"} defaultOpen={false}>
        {sources.map((source) => (
          <SourceEditor key={uuidv4()} source={source} onUpdate={handleUpdateSources} />
        ))}
      </CollapsiblePanel>
      <CollapsiblePanel title={"Base Map Services"} defaultOpen={false}>
        <BaseMapServicesEditor baseMapServices={baseMapServices} onUpdate={handleUpdateBaseMapServices} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"Search Configuration"} defaultOpen={false}>
        <SearchConfigEditor searchConfig={searchConfig} onUpdate={handleUpdateSearchConfig} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"View JSON Object"} defaultOpen={false}>
        <JSONViewer json={config} />
      </CollapsiblePanel>
      <CollapsiblePanel title={"Edit JSON"} defaultOpen={false}>
        <JSONEditor json={config} onUpdate={handleUpdateJson} />
      </CollapsiblePanel>
    </div>
  );
};

export default MapConfig;

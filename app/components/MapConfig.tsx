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

  const [editableConfig, setEditableConfig] = useState({
    name: mapConfig.name,
    is_secured: mapConfig.is_secured,
    allowed_roles: mapConfig.allowed_roles,
    editor_roles: mapConfig.editor_roles,
  });

  const handleConfigChange = (field: string, value: string | boolean) => {
    setEditableConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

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
      <CollapsiblePanel title={`Map - ${mapConfig.published ? "Published" : "Draft"}`} defaultOpen={true}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Name</span>
            </label>
            <input type="text" className="input input-bordered" value={editableConfig.name} onChange={(e) => handleConfigChange("name", e.target.value)} placeholder="Enter name" />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Version</span>
            </label>
            {mapConfig.version}
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Allowed Roles</span>
            </label>
            <input
              type="text"
              className="input input-bordered"
              value={editableConfig.allowed_roles}
              onChange={(e) => handleConfigChange("allowed_roles", e.target.value)}
              title="Allowed Roles"
              placeholder="Enter allowed roles"
            />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Editor Roles</span>
            </label>
            <input
              type="text"
              className="input input-bordered"
              value={editableConfig.editor_roles}
              onChange={(e) => handleConfigChange("editor_roles", e.target.value)}
              title="Editor Roles"
              placeholder="Enter editor roles"
            />
          </div>

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Is Secured</span>
              <input type="checkbox" className="toggle" checked={editableConfig.is_secured} onChange={(e) => handleConfigChange("is_secured", e.target.checked)} />
            </label>
          </div>
        </div>
      </CollapsiblePanel>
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
          <SourceEditor key={uuidv4()} source={source} onUpdate={(updatedSource) => handleUpdateSources([updatedSource])} />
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

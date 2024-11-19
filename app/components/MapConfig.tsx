import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { v4 as uuidv4 } from "uuid";
import CollapsiblePanel from "./CollapsiblePanel";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig }) => {
  const [editableConfig, setEditableConfig] = useState({
    name: mapConfig.map_name,
    is_secured: mapConfig.is_secured,
    allowed_roles: mapConfig.allowed_roles,
    editor_roles: mapConfig.editor_roles,
  });

  const handleConfigChange = (field: string, value: any) => {
    setEditableConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveDraft = () => {
    // Implement save draft logic
  };

  const handlePublish = () => {
    // Implement publish logic
  };

  return (
    <div className="p-4 bg-base-200">
      <CollapsiblePanel title={`Map`} defaultOpen={true}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Name</span>
            </label>
            <input type="text" className="input input-bordered" value={editableConfig.name} onChange={(e) => handleConfigChange("name", e.target.value)} placeholder="Enter name" />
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
    </div>
  );
};

export default MapConfig;

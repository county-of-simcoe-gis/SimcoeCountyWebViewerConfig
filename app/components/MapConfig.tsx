import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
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

  const handleConfigChange = (field: string, value: string | boolean) => {
    setEditableConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  return (
    <div className="p-4 bg-base-200">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Map Name</span>
        </label>
        <input type="text" className="input input-bordered" value={editableConfig.name} onChange={(e) => handleConfigChange("name", e.target.value)} placeholder="Enter name" />
      </div>
    </div>
  );
};

export default MapConfig;

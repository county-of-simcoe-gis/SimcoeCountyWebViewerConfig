import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig }) => {
  const { selectedVersion, saveVersion, deleteMap, publishVersion } = useSettingsStore();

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

  const handleSaveDraft = async () => {
    saveVersion();
  };

  const handleDeleteMap = async () => {
    deleteMap();
  };

  const handlePublish = async () => {
    if (selectedVersion?.id) publishVersion(selectedVersion.id);
  };

  return (
    <div className="p-4 bg-base-200">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Map Name</span>
        </label>
        <input type="text" className="input input-bordered" value={editableConfig.name} onChange={(e) => handleConfigChange("name", e.target.value)} placeholder="Enter name" />
      </div>

      {useSettingsStore.getState().selectedVersion && (
        <div className="mt-2">
          <span className="font-bold">Selected Version:</span> {useSettingsStore.getState().selectedVersion?.version}
        </div>
      )}

      <div className="flex space-x-2 mt-4">
        <button className="btn btn-primary" onClick={handleSaveDraft}>
          Save Draft
        </button>
        <button className="btn btn-error" onClick={handleDeleteMap}>
          Delete Map
        </button>
        <button className="btn btn-success" onClick={handlePublish} disabled={selectedVersion?.id === null || selectedVersion?.active}>
          Publish
        </button>
      </div>

      <DebugView />
    </div>
  );
};

export default MapConfig;

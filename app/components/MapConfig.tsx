import React, { useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig }) => {
  const { selectedVersion, saveVersion, deleteMap, publishVersion, hasChanges } = useSettingsStore();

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

  const handlePreview = () => {
    const baseUrl = `https://${mapConfig.is_secured ? "giswebdev.simcoe.ca/secure" : "giswebdev.simcoe.ca"}`;
    const versionParam = selectedVersion && !selectedVersion.active ? `&MAP_VERSION=${selectedVersion.id}` : "";

    window.open(`${baseUrl}?MAP_ID=${mapConfig.map_name}${versionParam}`, "_blank");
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
        <div className={!hasChanges() ? "tooltip tooltip-primary" : ""} data-tip={!hasChanges() ? "No changes to save" : ""}>
          <button className="btn btn-primary" onClick={handleSaveDraft} disabled={!hasChanges()}>
            Save Draft
          </button>
        </div>
        <button className="btn btn-error" onClick={handleDeleteMap}>
          Delete Map
        </button>
        <div
          className={selectedVersion?.id === null || selectedVersion?.active || hasChanges() ? "tooltip tooltip-success" : ""}
          data-tip={
            selectedVersion?.active ? "This version is already published" : selectedVersion?.id === null ? "Save changes before publishing" : hasChanges() ? "Save changes before publishing" : ""
          }
        >
          <button className="btn btn-success" onClick={handlePublish} disabled={selectedVersion?.id === null || selectedVersion?.active || hasChanges()}>
            Publish
          </button>
        </div>

        <div
          className={hasChanges() || !selectedVersion?.id ? "tooltip tooltip-info" : ""}
          data-tip={hasChanges() ? "Save changes before previewing" : !selectedVersion?.id ? "No version to preview" : ""}
        >
          <button className="btn btn-info" onClick={handlePreview} disabled={hasChanges() || !selectedVersion?.id}>
            Preview
          </button>
        </div>
      </div>

      <DebugView />
    </div>
  );
};

export default MapConfig;

import React, { useEffect, useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";
import { FaLock } from "react-icons/fa";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig: initialConfig }) => {
  const { mapConfig, setMapConfig, selectedVersion, saveVersion, deleteMap, publishVersion, hasChanges } = useSettingsStore();
  const validateMapName = useSettingsStore((state) => state.validateMapName);
  const [nameError, setNameError] = useState<string>("");

  useEffect(() => {
    if (!mapConfig && initialConfig) {
      setMapConfig(initialConfig);
    }
  }, [mapConfig, initialConfig, setMapConfig]);

  const handleConfigChange = (field: keyof MapConfigType, value: string | boolean) => {
    if (!mapConfig) return;
    setMapConfig({ ...mapConfig, [field]: value });
  };

  const handleNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value.toLowerCase();
    handleConfigChange("map_name", newName);
    const { isValid, error } = await validateMapName(newName);
    if (!isValid) {
      setNameError(error || "Invalid map name.");
    } else {
      setNameError("");
    }
  };

  const handleSaveDraft = async () => {
    if (nameError) return;
    saveVersion();
  };

  const handleDeleteMap = async () => {
    deleteMap();
  };

  const handlePublish = async () => {
    if (selectedVersion?.id) publishVersion(selectedVersion.id);
  };

  const handlePreview = () => {
    if (!mapConfig) return;
    const baseUrl = `https://${mapConfig.is_secured ? "giswebdev.simcoe.ca/secure" : "giswebdev.simcoe.ca"}`;
    const versionParam = selectedVersion && !selectedVersion.active ? `&MAP_VERSION=${selectedVersion.id}` : "";
    window.open(`${baseUrl}?MAP_ID=${mapConfig.map_name}${versionParam}`, "_blank");
  };

  if (!mapConfig) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 bg-base-200">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Map Name {mapConfig.is_secured && <FaLock className="ml-2 inline" title="This map is secured" />}</span>
        </label>
        <input type="text" className="input input-bordered" value={mapConfig.map_name || ""} onChange={handleNameChange} placeholder="Enter name" />
        {nameError && <p className="text-red-500 mt-1">{nameError}</p>}
      </div>

      {selectedVersion && (
        <div className="mt-2">
          <span className="font-bold">Selected Version:</span> {selectedVersion.version}
        </div>
      )}

      <div className="flex space-x-2 mt-4">
        <div className={!hasChanges() ? "tooltip tooltip-primary" : ""} data-tip={!hasChanges() ? "No changes to save" : ""}>
          <button className="btn btn-primary" onClick={handleSaveDraft} disabled={!hasChanges() || nameError !== ""}>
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

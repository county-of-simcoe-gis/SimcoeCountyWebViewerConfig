import React, { useEffect, useState } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";
import { FaLock, FaPencilAlt, FaSave } from "react-icons/fa";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { useModalStore } from "@/stores/modalStore";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig: initialConfig }) => {
  const { mapConfig, setMapConfig, selectedVersion, saveVersion, deleteMap, publishVersion, hasChanges, settings } = useSettingsStore();
  const validateMapName = useSettingsStore((state) => state.validateMapName);
  const { setIsOpen, setChildren } = useModalStore();
  const [nameError, setNameError] = useState<string>("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [localMapName, setLocalMapName] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (!mapConfig && initialConfig) {
      setMapConfig(initialConfig);
      setLocalMapName(initialConfig.map_name);
    } else if (mapConfig) {
      setLocalMapName(mapConfig.map_name);
    }
  }, [mapConfig, initialConfig, setMapConfig]);

  const handleNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value.toLowerCase();
    setLocalMapName(newName);
    const { isValid, error } = await validateMapName(newName);
    if (!isValid) {
      setNameError(error || "Invalid map name.");
    } else {
      setNameError("");
    }
  };

  const handleRenameConfirm = async () => {
    if (nameError || !mapConfig) return;

    const baseUrl = `https://${mapConfig.is_secured ? "giswebdev.simcoe.ca/secure" : "giswebdev.simcoe.ca"}`;
    const versionParam = selectedVersion && !selectedVersion.active ? `&MAP_VERSION=${selectedVersion.id}` : "";
    const previewUrl = `${baseUrl}?MAP_ID=${localMapName}${versionParam}`;

    const WarningContent = (
      <div>
        <h3 className="font-bold text-lg">Warning: URL Change</h3>
        <p className="py-4">
          You are about to change the map name from:
          <br />
          <span className="font-mono text-sm break-all text-warning">{mapConfig.map_name}</span>
          <br />
          to:
          <br />
          <span className="font-mono text-sm break-all text-success">{localMapName}</span>
          <br />
          <br />
          This will immediately update the map URL to:
          <br />
          <span className="font-mono text-sm break-all">{previewUrl}</span>
          <br />
          <br />
          Are you sure you want to continue?
        </p>
        <div className="modal-action">
          <button className="btn btn-error" onClick={() => setIsOpen(false)}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSaveConfirmed}>
            Save Changes
          </button>
        </div>
      </div>
    );

    setChildren(WarningContent);
    setIsOpen(true);
  };

  const handleSaveConfirmed = async () => {
    if (!mapConfig) return;
    const updatedConfig = { ...mapConfig, map_name: localMapName };

    try {
      const response = await axiosInstance.put(`/map/${mapConfig.id}`, updatedConfig);

      if (response.status !== 200) throw new Error("Failed to update map name");

      setMapConfig(updatedConfig);
      setIsRenaming(false);
      setIsOpen(false);
    } catch (error) {
      console.error("Error updating map name:", error);
    }
  };

  const handleCancelRename = () => {
    if (!mapConfig) return;
    setLocalMapName(mapConfig.map_name);
    setIsRenaming(false);
    setNameError("");
  };

  const validateAllSettings = () => {
    if (!settings) return false;

    // Validate each settings section
    const generalValidation = generalSettingsSchema.safeParse(settings.General);
    const searchValidation = searchSettingsSchema.safeParse(settings.Search);

    if (!generalValidation.success || !searchValidation.success) {
      const errors: string[] = [];

      if (!generalValidation.success) {
        errors.push(
          ...generalValidation.error.issues.map((issue) => {
            const fieldPath = issue.path.join(" > ");
            return `General > ${fieldPath}: ${issue.message}`;
          })
        );
      }

      if (!searchValidation.success) {
        errors.push(
          ...searchValidation.error.issues.map((issue) => {
            const fieldPath = issue.path.join(" > ");
            return `Search > ${fieldPath}: ${issue.message}`;
          })
        );
      }

      // Show validation errors in modal with improved formatting
      setChildren(
        <div>
          <h3 className="font-bold text-lg">Validation Errors</h3>
          <div className="py-4">
            <p>Please fix the following errors before saving:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {errors.map((error, index) => (
                <li key={index} className="text-error">
                  {error}
                </li>
              ))}
            </ul>
          </div>
          <div className="modal-action">
            <button className="btn" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
        </div>
      );
      setIsOpen(true);
      return false;
    }

    return true;
  };

  const handleSaveDraft = async () => {
    if (nameError) return;

    // Validate all settings before saving
    if (!validateAllSettings()) return;

    saveVersion();
  };

  const handleDeleteMap = async () => {
    const success = await deleteMap();
    if (success) {
      router.push("/");
    }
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
        <div className="flex gap-2">
          <input type="text" className="input input-bordered flex-grow" value={localMapName} onChange={handleNameChange} placeholder="Enter name" readOnly={!isRenaming} />
          {isRenaming ? (
            <>
              <button className="btn btn-primary btn-square" onClick={handleRenameConfirm} disabled={!!nameError} title="Save map name">
                <FaSave />
              </button>
              <button className="btn btn-ghost btn-square" onClick={handleCancelRename} title="Cancel rename">
                ✕
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-square" onClick={() => setIsRenaming(true)} title="Rename map">
              <FaPencilAlt />
            </button>
          )}
        </div>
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

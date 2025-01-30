import React, { useEffect, useState } from "react";
import CollapsiblePanel from "./CollapsiblePanel";
import JSONViewer from "./JSONViewer";
import JSONEditor from "./JSONEditor";
import { useSettingsStore } from "@/stores/settingsStore";
import { MapConfigType } from "@/interfaces/MapConfig";
const JsonContentEditor: React.FC = () => {
  const { selectedVersion, updateVersion, saveVersion } = useSettingsStore();
  const [jsonContent, setJsonContent] = useState<object>({});

  useEffect(() => {
    if (selectedVersion?.json) {
      try {
        const parsedJson = JSON.parse(selectedVersion.json);
        if (JSON.stringify(parsedJson) !== JSON.stringify(jsonContent)) {
          setJsonContent(parsedJson);
        }
      } catch (error) {
        console.error("Error parsing JSON:", error);
        setJsonContent({});
      }
    }
  }, [selectedVersion?.json]);

  if (!selectedVersion) return null;

  const handleJsonUpdate = (updatedJson: MapConfigType) => {
    updateVersion(JSON.stringify(updatedJson, null, 2));
  };

  return (
    <div className="p-4 bg-base-200">
      <CollapsiblePanel title={`JSON Content - Version ${selectedVersion.version} ${selectedVersion.active ? "(Active)" : ""}`} defaultOpen={true}>
        <div className="grid grid-cols-1 gap-4 mb-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Version</span>
            </label>
            <input type="text" className="input input-bordered" value={selectedVersion.version} aria-label="Version number" disabled />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Created By</span>
            </label>
            <input type="text" className="input input-bordered" value={selectedVersion.created_by || ""} aria-label="Created by user" disabled />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Created Date</span>
            </label>
            <input
              type="text"
              className="input input-bordered"
              value={selectedVersion.created_date ? new Date(selectedVersion.created_date).toLocaleString() : ""}
              aria-label="Created date"
              disabled
            />
          </div>
          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Active Version</span>
              <input type="checkbox" className="toggle" checked={selectedVersion.active} disabled />
            </label>
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel title="View JSON" defaultOpen={false}>
        <JSONViewer json={JSON.stringify(jsonContent)} />
      </CollapsiblePanel>

      <CollapsiblePanel title="Edit JSON" defaultOpen={false}>
        <JSONEditor json={JSON.stringify(jsonContent)} onUpdate={(updatedJson: string) => handleJsonUpdate(JSON.parse(updatedJson))} />
        <div className="mt-4">
          <button className="btn btn-primary" onClick={saveVersion}>
            Save Changes
          </button>
        </div>
      </CollapsiblePanel>
    </div>
  );
};

export default JsonContentEditor;

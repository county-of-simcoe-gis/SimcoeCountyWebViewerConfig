import React, { useState } from "react";
import { MapConfigJsonType } from "@/interfaces/MapConfigJson";
import CollapsiblePanel from "./CollapsiblePanel";
import JSONViewer from "./JSONViewer";
import JSONEditor from "./JSONEditor";

interface JsonContentEditorProps {
  content: MapConfigJsonType;
  onUpdate: (updatedJson: string) => void;
  onSave: () => void;
}

const JsonContentEditor: React.FC<JsonContentEditorProps> = ({ content, onUpdate, onSave }) => {
  const [jsonContent, setJsonContent] = useState<any>(content.json ? JSON.parse(content.json) : {});

  const handleJsonUpdate = (updatedJson: object) => {
    setJsonContent(updatedJson);
    onUpdate(JSON.stringify(updatedJson, null, 2));
  };

  return (
    <div className="p-4 bg-base-200">
      <CollapsiblePanel title={`JSON Content - Version ${content.version} ${content.active ? "(Active)" : ""}`} defaultOpen={true}>
        <div className="grid grid-cols-1 gap-4 mb-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Version</span>
            </label>
            <input type="text" className="input input-bordered" value={content.version} disabled />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Created By</span>
            </label>
            <input type="text" className="input input-bordered" value={content.created_by} disabled />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Created Date</span>
            </label>
            <input type="text" className="input input-bordered" value={new Date(content.created_date).toLocaleString()} disabled />
          </div>
          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Active Version</span>
              <input type="checkbox" className="toggle" checked={content.active} disabled />
            </label>
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel title="View JSON" defaultOpen={false}>
        <JSONViewer json={jsonContent} />
      </CollapsiblePanel>

      <CollapsiblePanel title="Edit JSON" defaultOpen={false}>
        <JSONEditor json={jsonContent} onUpdate={handleJsonUpdate} />
        <div className="mt-4">
          <button className="btn btn-primary" onClick={onSave}>
            Save Changes
          </button>
        </div>
      </CollapsiblePanel>
    </div>
  );
};

export default JsonContentEditor;

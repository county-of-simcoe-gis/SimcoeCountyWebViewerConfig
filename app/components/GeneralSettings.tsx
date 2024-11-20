import React from "react";
import { MapConfigType } from "@/interfaces/MapConfig";

interface GeneralSettingsProps {
  mapConfig: MapConfigType;
  editableConfig: {
    name: string;
    is_secured: boolean;
    allowed_roles: string;
    editor_roles: string;
  };
  handleConfigChange: (field: string, value: string | boolean) => void;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({ mapConfig, editableConfig, handleConfigChange }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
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
    </div>
  );
};

export default GeneralSettings;

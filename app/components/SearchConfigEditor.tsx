import React, { useState } from "react";
import { SearchConfig } from "@/interfaces/MapConfigJsonContent";

interface SearchConfigEditorProps {
  searchConfig: SearchConfig;
  onUpdate: (updatedConfig: SearchConfig) => void;
}

const SearchConfigEditor: React.FC<SearchConfigEditorProps> = ({ searchConfig, onUpdate }) => {
  const [editedConfig, setEditedConfig] = useState<SearchConfig>(searchConfig);

  const handleChange = (field: keyof SearchConfig, value: any) => {
    setEditedConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleDefaultSearchTypeChange = (field: keyof SearchConfig["defaultSearchType"], value: any) => {
    setEditedConfig((prev) => ({
      ...prev,
      defaultSearchType: { ...prev.defaultSearchType, [field]: value },
    }));
  };

  const handleSave = () => {
    onUpdate(editedConfig);
  };

  return (
    <div className="p-6 bg-base-200 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Edit Search Configuration</h2>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Placeholder:</span>
          <input type="text" value={editedConfig.placeHolder} onChange={(e) => handleChange("placeHolder", e.target.value)} className="input input-bordered w-full" />
        </label>
      </div>
      <div className="mb-4">
        <label className="label cursor-pointer">
          <span className="label-text">Hide Types:</span>
          <input type="checkbox" checked={editedConfig.hideTypes} onChange={(e) => handleChange("hideTypes", e.target.checked)} className="toggle toggle-primary" />
        </label>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Default Search Type</h3>
        <div className="mb-2">
          <label className="label">
            <span className="label-text">Label:</span>
            <input type="text" value={editedConfig.defaultSearchType.label} onChange={(e) => handleDefaultSearchTypeChange("label", e.target.value)} className="input input-bordered w-full" />
          </label>
        </div>
        <div>
          <label className="label">
            <span className="label-text">Value:</span>
            <input type="text" value={editedConfig.defaultSearchType.value} onChange={(e) => handleDefaultSearchTypeChange("value", e.target.value)} className="input input-bordered w-full" />
          </label>
        </div>
      </div>
      <button onClick={handleSave} className="btn btn-primary mt-4">
        Save Changes
      </button>
    </div>
  );
};

export default SearchConfigEditor;

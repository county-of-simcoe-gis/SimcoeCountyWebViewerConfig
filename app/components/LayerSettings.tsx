import React, { useState } from "react";
import { LayerSettingsType } from "@/interfaces/LayerSettingsType";
import { LayerSourceType } from "@/interfaces/LayerSourceType";
import LayerSource from "./LayerSource";

interface LayerSettingsProps {
  settings: LayerSettingsType;
  onUpdate: (updatedSettings: LayerSettingsType) => void;
}

const LayerSettings: React.FC<LayerSettingsProps> = ({ settings, onUpdate }) => {
  const [editingSource, setEditingSource] = useState<LayerSourceType | null>(null);

  const handleLayerSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    onUpdate({ ...settings, [name]: checked });
  };

  const handleAddSource = (newSource: LayerSourceType) => {
    onUpdate({
      ...settings,
      sources: [...(settings?.sources || []), newSource],
    });
  };

  const handleSaveSource = (updatedSource: LayerSourceType) => {
    if (updatedSource === editingSource) {
      // This is a cancel operation
      setEditingSource(null);
      return;
    }

    onUpdate({
      ...settings,
      sources: settings?.sources?.map((source) => (source === editingSource ? updatedSource : source)),
    });
    setEditingSource(null);
  };

  return (
    <div className="space-y-4">
      {/* Display Options Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Display Options</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Hide Layers</span>
              </label>
              <input type="checkbox" name="hideLayers" checked={settings?.hideLayers} onChange={handleLayerSettingsChange} className="checkbox" />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Table of Contents Type</span>
              </label>
              <select name="tocType" value={settings?.tocType} onChange={(e) => onUpdate({ ...settings, tocType: e.target.value as "FOLDER" | "LIST" })} className="select select-bordered w-full">
                <option value="FOLDER">Folder</option>
                <option value="LIST">List</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Sources Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Layer Sources</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            {/* Existing Sources List */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Sources</span>
              </label>
              <div className="bg-base-100 rounded-lg p-4">
                <ul className="space-y-2">
                  {settings?.sources?.map((source, index) => (
                    <li key={index} className="flex justify-between items-center bg-base-200 p-2 rounded">
                      <span>{source.name || source.layerUrl}</span>
                      <div className="space-x-2">
                        <button className="btn btn-primary btn-sm" onClick={() => setEditingSource(source)}>
                          Edit
                        </button>
                        <button
                          className="btn btn-error btn-sm"
                          onClick={() =>
                            onUpdate({
                              ...settings,
                              sources: settings?.sources?.filter((_, i) => i !== index),
                            })
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {editingSource ? <LayerSource onAdd={handleAddSource} onSave={handleSaveSource} source={editingSource} isEdit={true} /> : <LayerSource onAdd={handleAddSource} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LayerSettings;

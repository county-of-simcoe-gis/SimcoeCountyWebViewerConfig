import React, { useState } from "react";
import { LayerSourceType } from "@/interfaces/LayerSourceType";
import { useSettingsStore } from "@/stores/settingsStore";
import LayerSource from "./LayerSource";

const LayerSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [editingSource, setEditingSource] = useState<LayerSourceType | null>(null);

  const handleLayerSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        [name]: checked,
        hideLayers: settings?.Layers?.hideLayers ?? false,
      },
    });
  };

  const handleTocTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        tocType: e.target.value as "FOLDER" | "LIST",
        hideLayers: settings?.Layers?.hideLayers ?? false,
      },
    });
  };

  const handleAddSource = (newSource: LayerSourceType) => {
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: [...(settings?.Layers?.sources || []), newSource],
        hideLayers: settings?.Layers?.hideLayers ?? false,
      },
    });
  };

  const handleSaveSource = (updatedSource: LayerSourceType) => {
    if (updatedSource === editingSource) {
      // This is a cancel operation
      setEditingSource(null);
      return;
    }

    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: settings?.Layers?.sources?.map((source) => (source === editingSource ? updatedSource : source)) ?? [],
        hideLayers: settings?.Layers?.hideLayers ?? false,
      },
    });
    setEditingSource(null);
  };

  const handleRemoveSource = (index: number) => {
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: settings?.Layers?.sources?.filter((_, i) => i !== index) ?? [],
        hideLayers: settings?.Layers?.hideLayers ?? false,
      },
    });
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
              <input type="checkbox" name="hideLayers" checked={settings?.Layers?.hideLayers} onChange={handleLayerSettingsChange} className="checkbox" aria-label="Hide layers toggle" />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Table of Contents Type</span>
              </label>
              <select name="tocType" value={settings?.Layers?.tocType} onChange={handleTocTypeChange} className="select select-bordered w-full" aria-label="Table of contents type selector">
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
            <div className="form-control">
              <label className="label">
                <span className="label-text">Sources</span>
              </label>
              <div className="bg-base-100 rounded-lg p-4">
                <ul className="space-y-2">
                  {settings?.Layers?.sources?.map((source, index) => (
                    <li key={index} className="flex justify-between items-center bg-base-200 p-2 rounded">
                      <span>{source.name || source.layerUrl}</span>
                      <div className="space-x-2">
                        <button className="btn btn-primary btn-sm" onClick={() => setEditingSource(source)}>
                          Edit
                        </button>
                        <button className="btn btn-error btn-sm" onClick={() => handleRemoveSource(index)}>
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

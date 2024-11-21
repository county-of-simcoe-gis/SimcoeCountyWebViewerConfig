import React from "react";

const LayerSettings: React.FC = () => {
  const [layerSettings, setLayerSettings] = React.useState<LayerSettingsType>({
    hideLayers: false,
    tocType: "FOLDER",
    sources: [],
    toc: { sources: [] },
  });

  const handleLayerSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setLayerSettings((prev) => ({ ...prev, [name]: checked }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Hide Layers</span>
        </label>
        <input type="checkbox" name="hideLayers" checked={layerSettings.hideLayers} onChange={handleLayerSettingsChange} className="checkbox" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Table of Contents Type</span>
        </label>
        <select name="tocType" value={layerSettings.tocType} onChange={(e) => setLayerSettings((prev) => ({ ...prev, tocType: e.target.value as "FOLDER" | "LIST" }))} className="select">
          <option value="FOLDER">Folder</option>
          <option value="LIST">List</option>
        </select>
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Sources</span>
        </label>
        <ul className="list-disc pl-5">
          {layerSettings.sources?.map((source, index) => (
            <li key={index} className="flex justify-between items-center">
              <span>{source.name}</span>
              <button className="btn btn-error" onClick={() => removeSource(index)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Add Source</span>
        </label>
        <input
          type="text"
          placeholder="Source Name"
          className="input"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLInputElement).value) {
              const newSource = { name: (e.target as HTMLInputElement).value }; // Assuming LayerSourceType has a name property
              setLayerSettings((prev) => ({ ...prev, sources: [...(prev.sources || []), newSource] }));
              (e.target as HTMLInputElement).value = ""; // Clear input
            }
          }}
        />
      </div>
    </div>
  );
};

export default LayerSettings;

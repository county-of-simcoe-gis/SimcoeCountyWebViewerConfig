import React, { useState } from "react";
import { Source } from "@/interfaces/MapConfigJsonContent";

interface SourceEditorProps {
  source: Source;
  onUpdate: (updatedSource: Source) => void;
}

const SourceEditor: React.FC<SourceEditorProps> = ({ source, onUpdate }) => {
  const [editedSource, setEditedSource] = useState<Source>(source);

  const handleChange = (field: keyof Source, value: any) => {
    setEditedSource((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onUpdate(editedSource);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Source</h2>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Layer URL:</span>
          <input type="text" className="input input-bordered w-full" value={editedSource.layerUrl} onChange={(e) => handleChange("layerUrl", e.target.value)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Secure:</span>
          <input type="checkbox" className="checkbox" checked={editedSource.secure} onChange={(e) => handleChange("secure", e.target.checked)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Primary:</span>
          <input type="checkbox" className="checkbox" checked={editedSource.primary} onChange={(e) => handleChange("primary", e.target.checked)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Type:</span>
          <select className="select select-bordered w-full" value={editedSource.type} onChange={(e) => handleChange("type", e.target.value)}>
            <option value="">Select Type</option>
            <option value="arcgis">ArcGIS</option>
            <option value="layer">Layer</option>
            <option value="geoserver">GeoServer</option>
          </select>
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Open:</span>
          <input type="checkbox" className="checkbox" checked={editedSource.open} onChange={(e) => handleChange("open", e.target.checked)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Groups:</span>
          <input
            type="text"
            className="input input-bordered w-full"
            value={editedSource.groups?.join(", ") || ""}
            onChange={(e) =>
              handleChange(
                "groups",
                e.target.value.split(",").map((g) => g.trim())
              )
            }
            placeholder="Comma-separated groups"
          />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Name:</span>
          <input type="text" className="input input-bordered w-full" value={editedSource.name || ""} onChange={(e) => handleChange("name", e.target.value)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Layer Name:</span>
          <input type="text" className="input input-bordered w-full" value={editedSource.layerName || ""} onChange={(e) => handleChange("layerName", e.target.value)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Tiled:</span>
          <input type="checkbox" className="checkbox" checked={editedSource.tiled} onChange={(e) => handleChange("tiled", e.target.checked)} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">
          <span className="label-text">Projection:</span>
          <input type="text" className="input input-bordered w-full" value={editedSource.projection || ""} onChange={(e) => handleChange("projection", e.target.value)} />
        </label>
      </div>
      <button className="btn btn-primary mt-4" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
};

export default SourceEditor;

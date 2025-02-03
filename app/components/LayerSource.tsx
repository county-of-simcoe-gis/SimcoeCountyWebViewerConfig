import React, { useState, useEffect } from "react";
import { LayerSourceType } from "@/interfaces/LayerSourceType";

interface LayerSourceProps {
  onAdd: (source: LayerSourceType) => void;
  onSave?: (source: LayerSourceType) => void;
  source?: LayerSourceType;
  isEdit?: boolean;
}

const LayerSource: React.FC<LayerSourceProps> = ({ onAdd, onSave, source, isEdit = false }) => {
  const [newSource, setNewSource] = useState<Partial<LayerSourceType>>({});

  useEffect(() => {
    if (source && isEdit) {
      setNewSource(source);
    }
  }, [source, isEdit]);

  const handleSubmit = () => {
    if (newSource.layerUrl) {
      if (isEdit && onSave) {
        onSave(newSource as LayerSourceType);
      } else {
        onAdd(newSource as LayerSourceType);
      }
      setNewSource({}); // Reset form
    }
  };

  const handleCancel = () => {
    setNewSource({}); // Reset form
    if (isEdit && onSave) {
      onSave(source as LayerSourceType); // Restore original source
    }
  };

  return (
    <div className="collapse collapse-plus bg-base-100">
      <label>
        <span className="sr-only">Toggle layer source form</span>
        <input type="checkbox" defaultChecked={isEdit} title="Toggle layer source form" aria-label="Toggle layer source form" />
      </label>
      <div className="collapse-title text-lg font-medium">{isEdit ? "Edit Source" : "Add New Source"}</div>
      <div className="collapse-content">
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Layer URL*</span>
            </label>
            <input
              type="url"
              placeholder="Enter the layer service URL"
              className="input input-bordered"
              value={newSource.layerUrl || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, layerUrl: e.target.value }))}
              title="Enter the URL for the layer source"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Secure</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={newSource.secure || false}
                  onChange={(e) => setNewSource((prev) => ({ ...prev, secure: e.target.checked }))}
                  title="Enable for secure layer connections"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Primary</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={newSource.primary || false}
                  onChange={(e) => setNewSource((prev) => ({ ...prev, primary: e.target.checked }))}
                  title="Set as primary layer source"
                />
              </label>
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Name</span>
            </label>
            <input
              type="text"
              placeholder="Enter a descriptive name for the source"
              className="input input-bordered"
              value={newSource.name || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, name: e.target.value }))}
              title="Enter a name for this layer source"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Layer Name</span>
            </label>
            <input
              type="text"
              placeholder="Enter the layer's display name"
              className="input input-bordered"
              value={newSource.layerName || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, layerName: e.target.value }))}
              title="Enter the name of the layer"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Type</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={newSource.type || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, type: e.target.value as "arcgis" | "layer" | "geoserver" }))}
              title="Select the type of service"
              aria-label="Service Type"
            >
              <option value="">Select type...</option>
              <option value="arcgis">ArcGIS</option>
              <option value="layer">Layer</option>
              <option value="geoserver">GeoServer</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Source Type</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={newSource.sourceType || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, sourceType: e.target.value as "WMTS" | "ImageArcGISRest" }))}
              title="Select the source type for the layer"
              aria-label="Source Type"
            >
              <option value="">Select source type...</option>
              <option value="WMTS">WMTS</option>
              <option value="ImageArcGISRest">ImageArcGISRest</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Source</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={newSource.source || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, source: e.target.value as "WMTS" | "rest" }))}
              title="Select the source protocol"
              aria-label="Source Protocol"
            >
              <option value="">Select source...</option>
              <option value="WMTS">WMTS</option>
              <option value="rest">REST</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Tiled</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={newSource.tiled || false}
                  onChange={(e) => setNewSource((prev) => ({ ...prev, tiled: e.target.checked }))}
                  title="Enable for tiled layer source"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Open</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={newSource.open || false}
                  onChange={(e) => setNewSource((prev) => ({ ...prev, open: e.target.checked }))}
                  title="Set layer as open by default"
                />
              </label>
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Projection</span>
            </label>
            <input
              type="text"
              placeholder="e.g., EPSG:4326"
              className="input input-bordered"
              value={newSource.projection || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, projection: e.target.value }))}
              title="Enter the projection code (e.g., EPSG:4326)"
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">URL Type</span>
            </label>
            <input
              type="text"
              placeholder="Specify the URL format type"
              className="input input-bordered"
              value={newSource.urlType || ""}
              onChange={(e) => setNewSource((prev) => ({ ...prev, urlType: e.target.value }))}
              title="Specify the type of URL being used"
            />
          </div>

          <div className="flex gap-2">
            <button className="btn btn-primary flex-1" onClick={handleSubmit} disabled={!newSource.layerUrl}>
              {isEdit ? "Save Changes" : "Add Source"}
            </button>
            <button className="btn btn-ghost" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LayerSource;

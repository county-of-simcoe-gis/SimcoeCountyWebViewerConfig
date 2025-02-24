import React, { useState, useEffect } from "react";
import { LayerSourceArcGIS, LayerSourceGeoserver, LayerSourceLayerBase, LayerSourceType } from "@/interfaces/LayerSourceType";
import URLInput from "./URLInput";

interface LayerSourceProps {
  onSave?: (source: LayerSourceType) => void;
  source?: LayerSourceType;
}

const LayerSource: React.FC<LayerSourceProps> = ({ onSave, source }) => {
  const [localSource, setLocalSource] = useState<Partial<LayerSourceType>>({});

  useEffect(() => {
    if (source) {
      setLocalSource(source);
    } else if (!source) {
      setLocalSource({});
    }
  }, [source]);

  const handleFieldChange = (field: string, value: LayerSourceType[keyof LayerSourceType]) => {
    const updated = { ...localSource, [field]: value };
    setLocalSource(updated);
    if (onSave) {
      onSave(updated as LayerSourceType);
    }
  };

  const getSourceTypeOptions = (type: string | undefined) => {
    switch (type) {
      case "layer":
        return [
          { value: "WMTS", label: "WMTS" },
          { value: "ImageArcGISRest", label: "ImageArcGISRest" },
        ];
      default:
        return [];
    }
  };

  const getSourceOptions = (type: string | undefined, sourceType: string | undefined) => {
    if (type === "layer") {
      if (sourceType === "WMTS") return [{ value: "WMTS", label: "WMTS" }];
      if (sourceType === "ImageArcGISRest") return [{ value: "rest", label: "REST" }];
    }
    return [];
  };

  return (
    <div className="bg-base-200 p-4 rounded shadow-sm">
      <div className="form-control mb-2">
        <label className="label">
          <span className="label-text">Type</span>
        </label>
        <select
          title="Select layer source type"
          className="select select-bordered w-full"
          value={localSource.type || ""}
          onChange={(e) => handleFieldChange("type", e.target.value as "arcgis" | "layer" | "geoserver")}
        >
          <option value="">Select type...</option>
          <option value="arcgis">ArcGIS</option>
          <option value="layer">Layer</option>
          <option value="geoserver">GeoServer</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Secured</span>
            <input type="checkbox" className="checkbox" checked={localSource.secure || false} onChange={(e) => handleFieldChange("secure", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Primary</span>
            <input type="checkbox" className="checkbox" checked={localSource.primary || false} onChange={(e) => handleFieldChange("primary", e.target.checked)} />
          </label>
        </div>
      </div>
      <div className="form-control mb-2">
        <URLInput label="Layer URL*" value={localSource.layerUrl ?? ""} aria-label="URL input" onChange={(e) => handleFieldChange("layerUrl", e.target.value)} />
      </div>

      {localSource.type === "layer" && (
        <>
          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Name</span>
            </label>
            <input
              type="text"
              placeholder="Enter name"
              className="input input-bordered w-full"
              value={(localSource as LayerSourceLayerBase).name || ""}
              onChange={(e) => handleFieldChange("name", e.target.value)}
            />
          </div>

          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Layer Name</span>
            </label>
            <input
              type="text"
              placeholder="Enter layer name"
              className="input input-bordered w-full"
              value={(localSource as Partial<LayerSourceLayerBase>).layerName || ""}
              onChange={(e) => handleFieldChange("layerName", e.target.value)}
            />
          </div>

          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Source Type</span>
            </label>
            <select
              aria-label="Source Type"
              className="select select-bordered w-full"
              value={localSource.sourceType || ""}
              onChange={(e) => {
                const sourceType = e.target.value as "WMTS" | "ImageArcGISRest";
                handleFieldChange("sourceType", sourceType);
              }}
            >
              <option value="">Select source type...</option>
              {getSourceTypeOptions(localSource.type).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {localSource.sourceType && (
            <div className="form-control">
              <label className="label">
                <span className="label-text">Source</span>
              </label>
              <select title="Select source" className="select select-bordered w-full" value={localSource.source || ""} onChange={(e) => handleFieldChange("source", e.target.value as "WMTS" | "rest")}>
                <option value="">Select source...</option>
                {getSourceOptions(localSource.type, localSource.sourceType).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Projection</span>
            </label>
            <input
              type="text"
              placeholder="e.g., EPSG:4326"
              className="input input-bordered w-full"
              value={(localSource as Partial<LayerSourceLayerBase>).projection || ""}
              onChange={(e) => handleFieldChange("projection", e.target.value)}
            />
          </div>
        </>
      )}

      {localSource.type === "arcgis" && (
        <div className="form-control">
          <label className="label">
            <span className="label-text">Description Override</span>
          </label>
          <input
            type="text"
            placeholder="e.g., #Category=Labels"
            className="input input-bordered"
            value={(localSource as LayerSourceArcGIS).descriptionOverride || ""}
            onChange={(e) => handleFieldChange("descriptionOverride", e.target.value)}
          />
        </div>
      )}

      {localSource.type === "geoserver" && (
        <div className="form-control">
          <label className="label">
            <span className="label-text">URL Type</span>
          </label>
          <input
            type="text"
            placeholder="e.g., root"
            className="input input-bordered"
            value={(localSource as Partial<LayerSourceGeoserver>).urlType || ""}
            onChange={(e) => handleFieldChange("urlType", e.target.value)}
          />
        </div>
      )}

      <div className="form-control">
        <label className="cursor-pointer label">
          <span className="label-text">Red Folders</span>
          <input type="checkbox" className="checkbox" checked={localSource.useRedFolder || false} onChange={(e) => handleFieldChange("useRedFolder", e.target.checked)} />
        </label>
      </div>
      <div className="form-control">
        <label className="cursor-pointer label">
          <span className="label-text">Open</span>
          <input type="checkbox" className="checkbox" checked={localSource.open || false} onChange={(e) => handleFieldChange("open", e.target.checked)} />
        </label>
      </div>
    </div>
  );
};

export default LayerSource;

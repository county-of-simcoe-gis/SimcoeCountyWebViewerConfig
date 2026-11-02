import React, { useState, useEffect } from "react";
import { LayerSourceArcGIS, LayerSourceBase, LayerSourceGeoserver, LayerSourceLayerBase, LayerSourceLayerFeatureArcGISRest, LayerSourceType } from "@/interfaces/LayerSourceType";
import URLInput from "./URLInput";
import { useSession } from "next-auth/react";
import { toPickerColor } from "@/lib/folderColor";

interface LayerSourceProps {
  onSave?: (source: LayerSourceType) => void;
  source?: LayerSourceType;
}

const LayerSource: React.FC<LayerSourceProps> = ({ onSave, source }) => {
  const [localSource, setLocalSource] = useState<Partial<LayerSourceType>>({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingTypeChange, setPendingTypeChange] = useState<string | null>(null);
  const [urlPlaceholder, setUrlPlaceholder] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const { data: session } = useSession();

  // Check if user is admin
  useEffect(() => {
    const userRoles = session?.user?.roles || [];
    setIsAdmin(userRoles.includes("admin"));
  }, [session]);

  useEffect(() => {
    if (source) {
      setLocalSource(source);
    } else if (!source) {
      setLocalSource({});
    }
  }, [source]);

  const getUrlPlaceholder = (type: string | undefined, sourceType: string | undefined) => {
    if (type === "arcgis") return "Enter ArcGIS service URL (e.g. https://maps.simcoe.ca/arcgis/rest/services/Public/Assessment_Parcels_Dynamic/MapServer/)";
    else if (type === "geoserver") return "Enter GeoServer service URL (e.g. https://opengis.simcoe.ca/geoserver/simcoe/Config_Public_Default/ows?service=wms&version=1.3.0&request=GetCapabilities)";
    else if (type === "layer" && sourceType === "ImageArcGISRest") return "Enter ArcGIS service URL (e.g. https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/0)";
    else if (type === "layer" && sourceType === "TileArcGISRest") return "Enter ArcGIS service URL (e.g. https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/0)";
    else if (type === "layer" && sourceType === "FeatureArcGISRest")
      return "Enter ArcGIS feature layer URL (e.g. https://services.arcgis.com/wjcPoefzjpzCgffS/ArcGIS/rest/services/Active_Wildfire_Perimeters_in_Canada_View/FeatureServer/0)";
    else if (type === "layer" && sourceType === "ImageWMS") return "Enter WMS service URL (e.g. https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/0)";
    else if (type === "layer" && sourceType === "TileWMS") return "Enter WMS service URL (e.g. https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/0)";
    else if (type === "layer" && sourceType === "XYZ") return "Enter XYZ service URL (e.g. https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/0)";
    else if (type === "layer" && sourceType === "WMTS")
      return "Enter WMTS service URL (e.g. https://maps.simcoe.ca/arcgis/rest/services/Public/911_Ranges_Labels_Cache/MapServer/WMTS/1.0.0/WMTSCapabilities.xml)";
    else if (type === "layer") return "Enter layer URL (e.g. https://maps.simcoe.ca/arcgis/rest/services/Public/911_Ranges_Labels_Cache/MapServer/WMTS/1.0.0/WMTSCapabilities.xml)";

    return "";
  };

  useEffect(() => {
    setUrlPlaceholder(getUrlPlaceholder(localSource.type, localSource.sourceType));
  }, [localSource.type, localSource.sourceType]);

  // Any edit replaces the legacy useRedFolder flag, which folderColor already carries.
  const handleFieldChange = (field: string, value: LayerSourceType[keyof LayerSourceType]) => {
    const updated = { ...localSource, [field]: value };
    delete updated.useRedFolder;
    setLocalSource(updated);
    if (onSave) {
      onSave(updated as LayerSourceType);
    }
  };

  const handleBatchFieldChange = (updates: Partial<LayerSourceType>) => {
    const updated = { ...localSource, ...updates } as Partial<LayerSourceType>;
    delete updated.useRedFolder;
    setLocalSource(updated);
    if (onSave) {
      onSave(updated as LayerSourceType);
    }
  };

  const getSourceOptions = (sourceType: string | undefined) => {
    if (sourceType === "WMTS") return "WMTS";
    if (sourceType === "ImageArcGISRest" || sourceType === "TileArcGISRest" || sourceType === "FeatureArcGISRest") return "rest";
    if (sourceType === "ImageWMS" || sourceType === "TileWMS") return "WMS";
    if (sourceType === "XYZ") return "XYZ";
    return "";
  };

  const getSourceTypeOptions = (type: string | undefined) => {
    switch (type) {
      case "layer":
        return [
          { value: "WMTS", label: "WMTS" },
          { value: "ImageArcGISRest", label: "ImageArcGISRest" },
          { value: "TileArcGISRest", label: "TileArcGISRest" },
          { value: "FeatureArcGISRest", label: "FeatureArcGISRest" },
          { value: "ImageWMS", label: "ImageWMS" },
          { value: "TileWMS", label: "TileWMS" },
          { value: "XYZ", label: "XYZ" },
        ];
      default:
        return [];
    }
  };

  const getCommonFields = (source: Partial<LayerSourceType>) => {
    const { type, layerUrl, secure, primary, folderColor, open, showAllFields } = source;
    return { type, layerUrl, secure, primary, folderColor, open, showAllFields };
  };

  const handleTypeChangeAttempt = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value;

    // If changing from empty to a type, or changing to empty, no confirmation needed
    if (!localSource.type || !newType) {
      handleTypeChange(newType as "arcgis" | "layer" | "geoserver");
      return;
    }

    // If changing between types, show confirmation
    if (newType !== localSource.type) {
      setPendingTypeChange(newType);
      setShowConfirmation(true);
    }
  };

  const handleTypeChange = (newType: "arcgis" | "layer" | "geoserver" | "") => {
    const commonFields = getCommonFields(localSource);
    const updated = { ...commonFields, type: newType || undefined };

    setLocalSource(updated);
    if (onSave) {
      onSave(updated as LayerSourceType);
    }
  };

  const confirmTypeChange = () => {
    if (pendingTypeChange) {
      handleTypeChange(pendingTypeChange as "arcgis" | "layer" | "geoserver");
      setPendingTypeChange(null);
    }
    setShowConfirmation(false);
  };

  const cancelTypeChange = () => {
    setPendingTypeChange(null);
    setShowConfirmation(false);
  };

  const handleSourceTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sourceType = e.target.value as LayerSourceBase["sourceType"];
    const source = getSourceOptions(sourceType);

    // Use batch update to change both values at once
    handleBatchFieldChange({
      sourceType,
      source: source || undefined,
      ...(sourceType !== "FeatureArcGISRest" ? { labelField: undefined } : {}),
    });
  };

  return (
    <div className="bg-base-200 p-4 rounded shadow-sm">
      {showConfirmation && (
        <div className="fixed inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="bg-base-100 p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Change Layer Source Type?</h3>
            <p className="mb-4">Changing the layer source type will clear all type-specific fields. Are you sure you want to continue?</p>
            <div className="flex justify-end gap-2">
              <button className="btn btn-outline" onClick={cancelTypeChange}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={confirmTypeChange}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="form-control mb-2">
        <label className="label">
          <span className="label-text">Type</span>
        </label>
        <select title="Select layer source type" className="select select-bordered w-full" value={pendingTypeChange || localSource.type || ""} onChange={handleTypeChangeAttempt}>
          <option value="">Select type...</option>
          <option value="arcgis">ArcGIS</option>
          <option value="layer">Layer</option>
          <option value="geoserver">GeoServer</option>
        </select>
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
        </>
      )}

      <div className="form-control mb-2">
        <URLInput
          label={localSource.type !== "layer" ? "Service URL *" : "Layer URL *"}
          value={localSource.layerUrl ?? ""}
          aria-label="URL input"
          onChange={(e) => handleFieldChange("layerUrl", e.target.value)}
          tooltip={urlPlaceholder || undefined}
          placeholder={urlPlaceholder || undefined}
        />
      </div>

      {localSource.type === "layer" && (
        <>
          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Source Type</span>
            </label>
            <select aria-label="Source Type" className="select select-bordered w-full" value={localSource.sourceType ?? ""} onChange={handleSourceTypeChange}>
              <option value="">Select source type...</option>
              {getSourceTypeOptions(localSource.type).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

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

          {localSource.sourceType === "FeatureArcGISRest" && (
            <div className="form-control mb-2">
              <label className="label">
                <span className="label-text">Label Field</span>
              </label>
              <input
                type="text"
                aria-label="Label Field"
                placeholder="Field name or template, e.g. [WIND_SPEED] km/h ([WIND_CHILL]°F)"
                className="input input-bordered w-full"
                value={(localSource as Partial<LayerSourceLayerFeatureArcGISRest>).labelField || ""}
                onChange={(e) => handleFieldChange("labelField", e.target.value || undefined)}
              />
            </div>
          )}

          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Legend URL</span>
            </label>
            <input
              type="text"
              aria-label="Legend URL"
              placeholder="Enter legend image URL (optional)"
              className="input input-bordered w-full"
              value={(localSource as Partial<LayerSourceLayerBase>).legendUrl || ""}
              onChange={(e) => handleFieldChange("legendUrl", e.target.value || undefined)}
            />
          </div>

          <div className="form-control mb-2">
            <label className="cursor-pointer label">
              <span className="label-text">Tiled</span>
              <input type="checkbox" className="checkbox" checked={(localSource as Partial<LayerSourceLayerBase>).tiled || false} onChange={(e) => handleFieldChange("tiled", e.target.checked)} />
            </label>
          </div>

          <div className="form-control mb-2">
            <label className="label">
              <span className="label-text">Layer Groups</span>
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {(localSource as Partial<LayerSourceLayerBase>).groups?.map((group, index) => (
                <div key={index} className="badge badge-primary gap-1">
                  {group}
                  <button
                    type="button"
                    className="btn btn-xs btn-ghost"
                    onClick={() => {
                      const newGroups = [...((localSource as Partial<LayerSourceLayerBase>).groups || [])];
                      newGroups.splice(index, 1);
                      handleFieldChange("groups", newGroups as unknown as LayerSourceType[keyof LayerSourceType]);
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add group and press Enter"
                className="input input-bordered w-full"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.currentTarget.value.trim()) {
                    e.preventDefault();
                    const newGroup = e.currentTarget.value.trim();
                    const currentGroups = (localSource as Partial<LayerSourceLayerBase>).groups || [];
                    if (!currentGroups.includes(newGroup)) {
                      handleFieldChange("groups", [...currentGroups, newGroup] as unknown as LayerSourceType[keyof LayerSourceType]);
                      e.currentTarget.value = "";
                    }
                  }
                }}
              />
            </div>
          </div>
        </>
      )}

      {localSource.type === "arcgis" && (
        <div className="form-control mb-2">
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
        <div className="form-control mb-2">
          <label className="cursor-pointer label">
            <span className="label-text">Ignore Layer Groups</span>
            <input
              type="checkbox"
              className="checkbox"
              checked={(localSource as Partial<LayerSourceGeoserver>).urlType === "root"}
              onChange={(e) => handleFieldChange("urlType", e.target.checked ? "root" : undefined)}
            />
          </label>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-2">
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
        <label className="label" htmlFor="folderColor">
          <span className="label-text">Folder Color</span>
        </label>
        <div className="flex gap-2 items-center">
          <input
            id="folderColor"
            type="color"
            className="input input-bordered h-10 w-20"
            value={toPickerColor(localSource.folderColor)}
            onChange={(e) => handleFieldChange("folderColor", e.target.value)}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleFieldChange("folderColor", undefined)}>
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Open</span>
            <input type="checkbox" className="checkbox" checked={localSource.open || false} onChange={(e) => handleFieldChange("open", e.target.checked)} />
          </label>
        </div>
        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Show all fields in results</span>
            <input type="checkbox" className="checkbox" checked={localSource.showAllFields || false} onChange={(e) => handleFieldChange("showAllFields", e.target.checked)} />
          </label>
        </div>
        {localSource.type === "arcgis" && isAdmin && (
          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Use App Token</span>
              <input type="checkbox" className="checkbox" checked={localSource.appToken || false} onChange={(e) => handleFieldChange("appToken", e.target.checked)} />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default LayerSource;

import React, { useState, useEffect } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { BasemapSourceType, BasemapImageryService } from "@/interfaces/BasemapSourceType";
import Tooltip from "./Tooltip";

// URL validation function
const isValidUrl = (url: string): boolean => {
  if (!url) return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "https:";
  } catch {
    return false;
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeObj(targetObj: any, sourceObj: any, append = false) {
  Object.keys(sourceObj).forEach((key) => {
    if (typeof targetObj[key] === "object" && !(targetObj[key] instanceof Array)) {
      targetObj[key] = mergeObj(targetObj[key], sourceObj[key]);
    } else {
      if (targetObj[key] instanceof Array && append) {
        // Use spread operator instead of concat to avoid type issues
        targetObj[key] = [...sourceObj[key], ...targetObj[key]];
      } else targetObj[key] = sourceObj[key];
    }
  });
  return targetObj;
}

// URL input component with validation
export const ValidatedUrlInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}> = ({ value, onChange, placeholder, className = "input input-bordered w-full" }) => {
  const isValid = !value || isValidUrl(value);

  return (
    <div>
      <input
        type="text"
        className={`${className} ${!isValid ? "input-error" : ""}`}
        value={value}
        onChange={(e) => {
          const newValue = e.target.value;
          onChange(newValue);
        }}
        placeholder={placeholder}
      />
      {!isValid && <div className="text-error text-sm mt-1">URL must start with https:// and be a valid URL</div>}
    </div>
  );
};

// Default basemap configuration from the provided JSON
const DEFAULT_BASEMAP_CONFIG: BasemapSourceType = {
  defaultButton: "topo",
  imageryServices: [
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_1954_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "1954",
      fullExtent: [-8939199.533337621, 5454802.440978845, -8801041.585877508, 5612748.673941727],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_1978_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "1978",
      fullExtent: [-8939198.774465304, 5454802.850841734, -8801041.351645766, 5612747.926099348],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_1989_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "1989",
      fullExtent: [-8939198.774465304, 5454802.850841734, -8801041.351645766, 5612747.926099348],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_1997_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "1997",
      fullExtent: [-8939209.262138586, 5453383.540504173, -8799634.494968254, 5612747.404426142],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2002_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2002",
      fullExtent: [-8947220.760967761, 5448558.705193831, -8773607.10943329, 5611306.111624397],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2008_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2008",
      fullExtent: [-8947614.320379963, 5442293.149513868, -8801041.665360063, 5612817.832685983],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2012_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2012",
      fullExtent: [-8940584.631934738, 5454803.475123008, -8801041.532479912, 5612759.41073959],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2013_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2013",
      fullExtent: [-8939184.415645305, 5456195.94916096, -8801076.676160479, 5611330.116028212],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2016_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2016",
      fullExtent: [-8940584.631934738, 5454803.4751230525, -8801041.532479912, 5612759.410739558],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2018_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2018",
      fullExtent: [-8940584.631934738, 5455923.230242465, -8801043.336866248, 5612747.0814112425],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2022_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2022",
      fullExtent: [-8939184.811223287, 5454803.475123089, -8801041.532479914, 5612759.410739516],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2023_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2023",
      fullExtent: [-8939184.811223287, 5454803.475123089, -8801041.532479914, 5612759.410739516],
      type: "TileImage",
    },
    {
      url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Ortho_2024_Cache/MapServer/tile/{z}/{y}/{x}",
      name: "2024",
      fullExtent: [-8897238.520918317, 5489107.141924027, -8844782.837534107, 5578047.364868764],
      type: "TileImage",
    },
  ],
};

const BaseMapSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [activeTab, setActiveTab] = useState<"general" | "imagery" | "topo">("general");
  const [basemapConfig, setBasemapConfig] = useState<BasemapSourceType>(DEFAULT_BASEMAP_CONFIG);
  // Initialize with default values if settings are blank
  useEffect(() => {
    if (!settings?.Basemaps || isBasemapEmpty(settings.Basemaps)) {
      setBasemapConfig(DEFAULT_BASEMAP_CONFIG);
    } else {
      // Merge any missing properties with defaults
      const mergedBasemaps = mergeWithDefaults(settings.Basemaps, DEFAULT_BASEMAP_CONFIG);
      if (JSON.stringify(mergedBasemaps) !== JSON.stringify(settings.Basemaps)) {
        setBasemapConfig(mergedBasemaps);
      }
    }
  }, []);

  useEffect(() => {
    //remove any items from imageryServices array that match the default values comparing all values in each object to ensure they are unique and index in array, up to the first differing item then keep the rest of the array
    let hasChanged = false;
    const filteredImageryServices = basemapConfig.imageryServices?.filter((service, idx) => {
      const defaultService = DEFAULT_BASEMAP_CONFIG.imageryServices?.[idx];
      if (!defaultService) return true; // Keep services without a corresponding default

      // Compare properties
      if (
        service.url !== defaultService.url ||
        service.name !== defaultService.name ||
        JSON.stringify(service.fullExtent) !== JSON.stringify(defaultService.fullExtent) ||
        service.type !== defaultService.type
      ) {
        hasChanged = true;
      }
      return hasChanged;
    });

    //strip out any values that match the default values
    const currentBasemapConfig = { ...basemapConfig, imageryServices: filteredImageryServices || [] };
    const filteredBasemapConfig = {
      ...Object.fromEntries(Object.entries(currentBasemapConfig).filter(([key, value]) => value !== DEFAULT_BASEMAP_CONFIG[key as keyof BasemapSourceType])),
    } as BasemapSourceType;

    updateBasemapSettings(filteredBasemapConfig);
  }, [basemapConfig]);

  // Check if basemap settings are empty or incomplete
  const isBasemapEmpty = (basemap: BasemapSourceType): boolean => {
    return !basemap.imageryServices?.length;
  };

  // Merge current settings with defaults for any missing properties
  const mergeWithDefaults = (current: BasemapSourceType, defaults: BasemapSourceType): BasemapSourceType => {
    current = mergeObj(current, defaults, true);
    return {
      defaultButton: current.defaultButton || defaults.defaultButton,
      imageryServices: current.imageryServices?.length ? [...new Map(current.imageryServices.reverse().map((item) => [item["name"], item])).values()] : defaults.imageryServices,
    };
  };

  // Helper function to update basemap settings
  const updateBasemapSettings = (newBasemaps: BasemapSourceType) => {
    handleChange({
      ...settings!,
      Basemaps: newBasemaps,
    });
  };

  // Handle default button change
  const handleDefaultButtonChange = (value: string) => {
    setBasemapConfig({
      ...basemapConfig,
      defaultButton: value,
    });
  };

  // Handle imagery service changes
  const handleImageryServiceChange = (index: number, field: keyof BasemapImageryService, value: string | number[]) => {
    const newServices = [...(basemapConfig.imageryServices || [])];

    if (field === "fullExtent" && Array.isArray(value)) {
      newServices[index] = {
        ...newServices[index],
        [field]: value as [number, number, number, number],
      };
    } else {
      newServices[index] = {
        ...newServices[index],
        [field]: value,
      };
    }

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: newServices,
    });
  };

  // Reorder imagery services (move up or down)
  const reorderImageryService = (index: number, direction: "up" | "down") => {
    const newServices = [...(basemapConfig.imageryServices || [])];

    if (direction === "up" && index > 0) {
      // Swap with previous item
      [newServices[index - 1], newServices[index]] = [newServices[index], newServices[index - 1]];
    } else if (direction === "down" && index < newServices.length - 1) {
      // Swap with next item
      [newServices[index], newServices[index + 1]] = [newServices[index + 1], newServices[index]];
    }

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: newServices,
    });
  };

  // Add new imagery service
  const addImageryService = () => {
    const newService: BasemapImageryService = {
      url: "",
      name: `New Imagery ${basemapConfig.imageryServices?.length ? basemapConfig.imageryServices?.length + 1 : 1}`,
      fullExtent: [0, 0, 0, 0],
      type: "TileImage",
    };

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: [...(basemapConfig.imageryServices || []), newService],
    });
  };

  // Remove imagery service
  const removeImageryService = (index: number) => {
    const newServices = [...(basemapConfig.imageryServices || [])];
    newServices.splice(index, 1);

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: newServices,
    });
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      {/* Tabs */}
      <div className="tabs tabs-boxed mb-4">
        <button className={`tab ${activeTab === "general" ? "tab-active" : ""}`} onClick={() => setActiveTab("general")}>
          General Settings
        </button>
        <button className={`tab ${activeTab === "imagery" ? "tab-active" : ""}`} onClick={() => setActiveTab("imagery")}>
          Imagery Services
        </button>
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">General Basemap Settings</h2>

          <div className="form-control">
            <label className="label">
              <span className="label-text flex items-center gap-2">
                Default Basemap Button
                <Tooltip text="Sets the default basemap type that will be active when the application loads" />
              </span>
            </label>
            <select className="select select-bordered w-full" value={basemapConfig.defaultButton || "topo"} onChange={(e) => handleDefaultButtonChange(e.target.value)}>
              <option value="topo">Topo</option>
              <option value="imagery">Imagery</option>
            </select>
          </div>
        </div>
      )}

      {/* Imagery Services */}
      {activeTab === "imagery" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              Imagery Services
              <Tooltip text="Imagery services provide aerial and satellite imagery for different years or sources" />
            </h2>
            <button className="btn btn-primary btn-sm" onClick={addImageryService}>
              Add Imagery Service
            </button>
          </div>

          <ul className="space-y-4">
            {basemapConfig.imageryServices?.map((service, index) => (
              <li key={index} className="p-4 border rounded-lg bg-white shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">{service.name || `Imagery ${index + 1}`}</h3>
                  <div className="flex gap-2">
                    <button className="btn btn-secondary btn-sm" onClick={() => reorderImageryService(index, "up")} disabled={index === 0} title="Move Up">
                      ↑
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => reorderImageryService(index, "down")} disabled={index === basemapConfig.imageryServices!.length - 1} title="Move Down">
                      ↓
                    </button>
                    <button className="btn btn-error btn-sm" onClick={() => removeImageryService(index)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Name
                        <Tooltip text="Display name for this imagery service (e.g., year or source)" />
                      </span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered w-full"
                      value={service.name || ""}
                      onChange={(e) => handleImageryServiceChange(index, "name", e.target.value)}
                      placeholder="Service Name"
                    />
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        URL
                        <Tooltip text="URL endpoint for the imagery service" />
                      </span>
                    </label>
                    <ValidatedUrlInput value={service.url || ""} onChange={(value) => handleImageryServiceChange(index, "url", value)} placeholder="Service URL" />
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Type
                        <Tooltip text="The type of imagery service (TileImage for standard tile services, XYZ for services using x/y/z coordinates)" />
                      </span>
                    </label>
                    <select className="select select-bordered w-full" value={service.type || "TileImage"} onChange={(e) => handleImageryServiceChange(index, "type", e.target.value)}>
                      <option value="TileImage">TileImage</option>
                      <option value="XYZ">XYZ</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Full Extent [minX, minY, maxX, maxY]
                        <Tooltip text="The geographic extent of the imagery in map coordinates (minX, minY, maxX, maxY)" />
                      </span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered w-full"
                      value={(service.fullExtent || [0, 0, 0, 0]).join(", ")}
                      onChange={(e) => {
                        const values = e.target.value.split(",").map((v) => parseFloat(v.trim()));
                        if (values.length === 4 && values.every((v) => !isNaN(v))) {
                          handleImageryServiceChange(index, "fullExtent", values);
                        }
                      }}
                      placeholder="e.g., -180, -90, 180, 90"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BaseMapSettings;

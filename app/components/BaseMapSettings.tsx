import React, { useState, useEffect } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { BasemapSourceType, BasemapImageryService } from "@/interfaces/BasemapSourceType";
import Tooltip from "./Tooltip";
import imageryServicesConfig from "@/../config/imagery-services.json";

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

// Structural comparison of two imagery services (all fields)
const areServicesEqual = (a: BasemapImageryService, b: BasemapImageryService): boolean =>
  a.url === b.url && a.name === b.name && a.type === b.type && JSON.stringify(a.fullExtent) === JSON.stringify(b.fullExtent);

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

// Default basemap configuration using the imported JSON
const DEFAULT_BASEMAP_CONFIG: BasemapSourceType = {
  defaultButton: "topo",
  imageryServices: imageryServicesConfig.imageryServices as BasemapImageryService[],
};

// Deep clone services so store/config objects are never mutated
const cloneServices = (services: BasemapImageryService[]): BasemapImageryService[] =>
  services.map((service) => ({ ...service, fullExtent: [...service.fullExtent] as [number, number, number, number] }));

// Structural equality for basemap configs (order-sensitive for imageryServices).
// A missing Basemaps object is treated as an empty config with the default button.
const areBasemapsEqual = (a?: BasemapSourceType, b?: BasemapSourceType): boolean => {
  if ((a?.defaultButton ?? "topo") !== (b?.defaultButton ?? "topo")) return false;
  if ((a?.defaultImageryName || undefined) !== (b?.defaultImageryName || undefined)) return false;
  const aServices = a?.imageryServices ?? [];
  const bServices = b?.imageryServices ?? [];
  return aServices.length === bServices.length && aServices.every((service, idx) => areServicesEqual(service, bServices[idx]));
};

// Imagery services as they should be persisted. The display always begins with the untouched
// default prefix, so normally only the suffix from the first deviation onward is stored. However,
// the prefix length must be recoverable from the saved list alone: when the suffix would be as
// long as (or longer than) the default list, the whole displayed list is kept so the deviation
// point (and any deleted defaults) stays recoverable.
const toPersistedImageryServices = (services: BasemapImageryService[]): BasemapImageryService[] => {
  const defaultServices = DEFAULT_BASEMAP_CONFIG.imageryServices ?? [];

  let deviationIndex = 0;
  while (deviationIndex < services.length && deviationIndex < defaultServices.length && areServicesEqual(services[deviationIndex], defaultServices[deviationIndex])) {
    deviationIndex++;
  }

  const suffix = services.slice(deviationIndex);
  // If the suffix is as long as the defaults, its length alone would wrongly imply "no prefix".
  // Keep the full list instead — its length then exceeds the default count and still resolves.
  return cloneServices(suffix.length >= defaultServices.length ? services : suffix);
};

// Find a default service by its unique name
const findDefaultServiceByName = (name?: string): BasemapImageryService | undefined => (DEFAULT_BASEMAP_CONFIG.imageryServices ?? []).find((defaultService) => defaultService.name === name);

const BaseMapSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [activeTab, setActiveTab] = useState<"general" | "imagery" | "topo">("general");
  // Initialize from saved settings: the saved list is the suffix starting at the first position
  // that deviates from the defaults, so the untouched default prefix is prepended back. The prefix
  // length is recovered exactly from the saved length (persist keeps the full list whenever the
  // suffix alone would be ambiguous).
  const [basemapConfig, setBasemapConfig] = useState<BasemapSourceType>(() => {
    const saved = settings?.Basemaps;
    const defaultServices = DEFAULT_BASEMAP_CONFIG.imageryServices ?? [];
    if (!saved?.imageryServices?.length) {
      return { ...DEFAULT_BASEMAP_CONFIG, imageryServices: cloneServices(defaultServices) };
    }
    const savedServices = cloneServices(saved.imageryServices);
    const prefixLength = Math.max(0, defaultServices.length - savedServices.length);
    return {
      ...saved,
      defaultButton: saved.defaultButton ?? DEFAULT_BASEMAP_CONFIG.defaultButton,
      imageryServices: [...cloneServices(defaultServices.slice(0, prefixLength)), ...savedServices],
    };
  });

  // Persist the displayed configuration. Only overridden layers are stored: when the displayed list
  // exactly matches the defaults, an empty list is saved. The store is only touched when the
  // persisted value would actually differ, so simply browsing to this tab never modifies settings.
  useEffect(() => {
    const imageryServices = toPersistedImageryServices(basemapConfig.imageryServices ?? []);
    const nextBasemaps: BasemapSourceType = {
      ...settings?.Basemaps,
      defaultButton: basemapConfig.defaultButton ?? DEFAULT_BASEMAP_CONFIG.defaultButton,
      // Dropped when it no longer names a displayed service (deleted or renamed)
      defaultImageryName: (basemapConfig.imageryServices ?? []).some((service) => service.name === basemapConfig.defaultImageryName) ? basemapConfig.defaultImageryName : undefined,
      imageryServices,
    };

    if (!areBasemapsEqual(nextBasemaps, settings?.Basemaps)) {
      handleChange({
        ...settings!,
        Basemaps: nextBasemaps,
      });
    }
  }, [basemapConfig]);

  // Handle default button change
  const handleDefaultButtonChange = (value: string) => {
    setBasemapConfig({
      ...basemapConfig,
      defaultButton: value,
    });
  };

  // Handle default imagery change (empty string clears it)
  const handleDefaultImageryChange = (value: string) => {
    setBasemapConfig({
      ...basemapConfig,
      defaultImageryName: value || undefined,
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

  // Check if a service matches a default service name (from JSON config)
  const isDefaultService = (service: BasemapImageryService): boolean => !!findDefaultServiceByName(service.name);

  // Check if a default-named service has been modified from its default values
  const isDefaultServiceModified = (service: BasemapImageryService): boolean => {
    const defaultService = findDefaultServiceByName(service.name);
    if (!defaultService) return false;
    return !areServicesEqual(service, defaultService);
  };

  // Restore a default-named service to its original values
  const restoreDefaultService = (index: number) => {
    const service = basemapConfig.imageryServices?.[index];
    const defaultService = findDefaultServiceByName(service?.name);
    if (!defaultService) return;

    const newServices = [...(basemapConfig.imageryServices || [])];
    newServices[index] = { ...defaultService, fullExtent: [...defaultService.fullExtent] as [number, number, number, number] };

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: newServices,
    });
  };

  // Remove imagery service (any row can be removed; the list represents overrides)
  const removeImageryService = (index: number) => {
    const newServices = [...(basemapConfig.imageryServices || [])];
    newServices.splice(index, 1);

    setBasemapConfig({
      ...basemapConfig,
      imageryServices: newServices,
    });
  };

  // The list is displayed in reverse order for the user; the stored/parsed order is unchanged.
  // displayedIndex maps to the underlying array index via `toActualIndex`.
  const displayedServices = [...(basemapConfig.imageryServices ?? [])].reverse();
  const toActualIndex = (displayedIndex: number): number => displayedServices.length - 1 - displayedIndex;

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

          <div className="form-control">
            <label className="label">
              <span className="label-text flex items-center gap-2">
                Default Imagery
                <Tooltip text="Sets the imagery service that is shown when the imagery basemap is first activated" />
              </span>
            </label>
            <select className="select select-bordered w-full" value={basemapConfig.defaultImageryName || ""} onChange={(e) => handleDefaultImageryChange(e.target.value)}>
              <option value="">None</option>
              {[...new Set((basemapConfig.imageryServices ?? []).map((service) => service.name).filter(Boolean))].map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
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

          <div className="alert alert-info">
            <div className="flex">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <div>
                <h3 className="font-bold">Imagery Overrides</h3>
                <div className="text-xs">
                  Only overridden layers are saved. Default layers that you haven&apos;t overridden are shown below your overrides for reference; editing or reordering them turns them into overrides.
                  Services matching a default name show a &quot;Default&quot; badge and can be restored to their default values.
                </div>
              </div>
            </div>
          </div>

          <ul className="space-y-4">
            {displayedServices.map((service, displayedIndex) => {
              const index = toActualIndex(displayedIndex);
              return (
                <li key={index} className="p-4 border rounded-lg bg-card text-card-foreground shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{service.name || `Imagery ${index + 1}`}</h3>
                      {isDefaultService(service) && <span className="badge badge-info badge-sm">Default</span>}
                      {isDefaultServiceModified(service) && <span className="badge badge-warning badge-sm">Modified</span>}
                    </div>
                    <div className="flex gap-2">
                      {/* Display is reversed, so visual up/down swap the underlying direction */}
                      <button className="btn btn-secondary btn-sm" onClick={() => reorderImageryService(index, "down")} disabled={displayedIndex === 0} title="Move Up">
                        ↑
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => reorderImageryService(index, "up")} disabled={displayedIndex === displayedServices.length - 1} title="Move Down">
                        ↓
                      </button>
                      {isDefaultServiceModified(service) && (
                        <button className="btn btn-warning btn-sm" onClick={() => restoreDefaultService(index)} title="Restore to default values">
                          Restore Default
                        </button>
                      )}
                      <button className="btn btn-error btn-sm" onClick={() => removeImageryService(index)} title="Remove service">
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
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BaseMapSettings;

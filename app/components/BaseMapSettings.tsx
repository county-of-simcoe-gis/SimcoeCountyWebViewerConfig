import React, { useState, useEffect } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { BasemapSourceType, BasemapImageryService, TopoService, SpecialService } from "@/interfaces/BasemapSourceType";

// Helper component for tooltips
const HelpTooltip: React.FC<{ text: string }> = ({ text }) => (
  <div className="tooltip" data-tip={text}>
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      ></path>
    </svg>
  </div>
);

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
  streetService: {
    url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Streets_Cache/MapServer/tile/{z}/{y}/{x}",
    fullExtent: [-8938992.401246801, 5456230.285257593, -8801900.781241283, 5610242.681997935],
  },
  bathymetryService: {
    url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Bathymetry_Cache/MapServer/tile/{z}/{y}/{x}",
    fullExtent: [-9118041.67548189, 5494116.533098262, -8805900.95513073, 5785509.4618044235],
  },
  worldImageryService: "https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  topoServices: [
    {
      name: "Topographic",
      image: "topo.png",
      index: 0,
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
          type: "ESRI_TILED",
          isOverlay: true,
        },
        {
          url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Topo_Cache/MapServer/tile/{z}/{y}/{x}",
          type: "SIMCOE_TILED",
          fullExtent: [-9127039.9939, 5219474.5973000005, -8607132.7041, 5807644.523699999],
          isOverlay: true,
        },
        {
          url: "https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_WorldTopoCanadianStyle.json",
          excludePrint: true,
        },
        {
          url: "https://tiles.arcgis.com/tiles/B6yKvIZqzuOr0jBR/arcgis/rest/services/Canada_Hillshade/MapServer/tile/{z}/{y}/{x}",
          type: "ESRI_TILED",
          isOverlay: true,
          excludePrint: true,
        },
        {
          url: "https://tiles.arcgis.com/tiles/B6yKvIZqzuOr0jBR/arcgis/rest/services/Canada_Topographic/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_Canada_Topographic.json",
          maxZoom: 23,
          excludePrint: true,
        },
      ],
    },
    {
      name: "Light Grey",
      image: "light-grey.png",
      index: 1,
      layers: [
        {
          url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Streets_Black_And_White_Cache/MapServer/tile/{z}/{y}/{x}",
          type: "SIMCOE_TILED",
          isOverlay: true,
          fullExtent: [-9127039.9939, 5219474.5973000005, -8607132.7041, 5807644.523699999],
        },
        {
          url: "https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_LightGreyBackground.json",
          excludePrint: true,
        },
        {
          url: "https://tiles.arcgis.com/tiles/B6yKvIZqzuOr0jBR/arcgis/rest/services/Canada_Topographic/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_LightGrey.json",
          excludePrint: true,
        },
      ],
    },
    {
      name: "Streets",
      image: "streets.png",
      index: 2,
      layers: [
        {
          url: "https://maps.simcoe.ca/arcgis/rest/services/Public/Streets_Black_And_White_Cache/MapServer/tile/{z}/{y}/{x}",
          type: "SIMCOE_TILED",
          isOverlay: true,
          fullExtent: [-9127039.9939, 5219474.5973000005, -8607132.7041, 5807644.523699999],
        },
        {
          url: "https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_Streets_Night_Background.json",
          excludePrint: true,
        },
        {
          url: "https://tiles.arcgis.com/tiles/B6yKvIZqzuOr0jBR/arcgis/rest/services/Canada_Topographic/VectorTileServer",
          type: "ESRI_VECTOR_TILED",
          isOverlay: true,
          rootPath: "https://opengis2.simcoe.ca/static/basemap/ESRI_Streets_Night.json",
          minZoom: 0,
          maxZoom: 23,
          excludePrint: true,
        },
      ],
    },
    {
      name: "LIO Topographic",
      image: "LIO_Topo_2.png",
      index: 3,
      layers: [
        {
          url: "https://ws.lioservices.lrc.gov.on.ca/arcgis1/rest/services/LIO_Cartographic/LIO_Topographic/MapServer/tile/{z}/{y}/{x}",
          type: "ESRI_TILED",
          isOverlay: true,
          fullExtent: [-1.85562536661e7, -773026.2100000009, -2019762.2597999983, 1.0008766186999999],
        },
      ],
    },
    {
      name: "Open Street Map",
      image: "osm-topo.jpg",
      index: 4,
      layers: [
        {
          url: "",
          type: "OSM",
        },
      ],
    },
  ],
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
      url: "http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}",
      name: "Google",
      fullExtent: [-8939184.811223287, 5455923.230242465, -8801043.336866248, 5612747.0814112425],
      type: "XYZ",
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

  // Initialize with default values if settings are blank
  useEffect(() => {
    if (!settings?.Basemaps || isBasemapEmpty(settings.Basemaps)) {
      handleChange({
        ...settings!,
        Basemaps: DEFAULT_BASEMAP_CONFIG,
      });
    } else {
      // Merge any missing properties with defaults
      const mergedBasemaps = mergeWithDefaults(settings.Basemaps, DEFAULT_BASEMAP_CONFIG);
      if (JSON.stringify(mergedBasemaps) !== JSON.stringify(settings.Basemaps)) {
        handleChange({
          ...settings!,
          Basemaps: mergedBasemaps,
        });
      }
    }
  }, [settings, handleChange]);

  // Check if basemap settings are empty or incomplete
  const isBasemapEmpty = (basemap: BasemapSourceType): boolean => {
    return !basemap.topoServices?.length && !basemap.imageryServices?.length;
  };

  // Merge current settings with defaults for any missing properties
  const mergeWithDefaults = (current: BasemapSourceType, defaults: BasemapSourceType): BasemapSourceType => {
    return {
      defaultButton: current.defaultButton || defaults.defaultButton,
      streetService: current.streetService || defaults.streetService,
      bathymetryService: current.bathymetryService || defaults.bathymetryService,
      worldImageryService: current.worldImageryService || defaults.worldImageryService,
      topoServices: current.topoServices?.length ? current.topoServices : defaults.topoServices,
      imageryServices: current.imageryServices?.length ? current.imageryServices : defaults.imageryServices,
    };
  };

  // Helper function to update basemap settings
  const updateBasemapSettings = (newBasemaps: BasemapSourceType) => {
    handleChange({
      ...settings!,
      Basemaps: newBasemaps,
    });
  };

  // Handle special service changes (street, bathymetry)
  const handleSpecialServiceChange = (serviceType: "streetService" | "bathymetryService", field: keyof SpecialService, value: string | number[]) => {
    const currentService = settings?.Basemaps[serviceType] || { url: "", fullExtent: [0, 0, 0, 0] };
    let updatedService: SpecialService;

    if (field === "fullExtent" && Array.isArray(value)) {
      updatedService = {
        ...currentService,
        [field]: value as [number, number, number, number],
      };
    } else {
      updatedService = {
        ...currentService,
        [field]: value,
      };
    }

    updateBasemapSettings({
      ...settings!.Basemaps,
      [serviceType]: updatedService,
    });
  };

  // Handle world imagery service change
  const handleWorldImageryChange = (value: string) => {
    updateBasemapSettings({
      ...settings!.Basemaps,
      worldImageryService: value,
    });
  };

  // Handle default button change
  const handleDefaultButtonChange = (value: string) => {
    updateBasemapSettings({
      ...settings!.Basemaps,
      defaultButton: value,
    });
  };

  // Handle imagery service changes
  const handleImageryServiceChange = (index: number, field: keyof BasemapImageryService, value: string | number[]) => {
    const newServices = [...(settings?.Basemaps.imageryServices || [])];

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

    updateBasemapSettings({
      ...settings!.Basemaps,
      imageryServices: newServices,
    });
  };

  // Add new imagery service
  const addImageryService = () => {
    const newService: BasemapImageryService = {
      url: "",
      name: `New Imagery ${settings?.Basemaps.imageryServices?.length ? settings?.Basemaps.imageryServices?.length + 1 : 1}`,
      fullExtent: [0, 0, 0, 0],
      type: "TileImage",
    };

    updateBasemapSettings({
      ...settings!.Basemaps,
      imageryServices: [...(settings?.Basemaps.imageryServices || []), newService],
    });
  };

  // Remove imagery service
  const removeImageryService = (index: number) => {
    const newServices = [...(settings?.Basemaps.imageryServices || [])];
    newServices.splice(index, 1);

    updateBasemapSettings({
      ...settings!.Basemaps,
      imageryServices: newServices,
    });
  };

  // Handle topo service changes
  const handleTopoServiceChange = (index: number, field: keyof TopoService, value: string | number | number[]) => {
    const newServices = [...(settings?.Basemaps.topoServices || [])];
    newServices[index] = { ...newServices[index], [field]: value };

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: newServices,
    });
  };

  // Add new topo service
  const addTopoService = () => {
    const newService: TopoService = {
      name: `New Topo ${settings?.Basemaps.topoServices?.length ? settings?.Basemaps.topoServices?.length + 1 : 1}`,
      image: "",
      index: settings?.Basemaps.topoServices?.length || 0,
      layers: [],
    };

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: [...(settings?.Basemaps.topoServices || []), newService],
    });
  };

  // Remove topo service
  const removeTopoService = (index: number) => {
    const newServices = [...(settings?.Basemaps.topoServices || [])];
    newServices.splice(index, 1);

    // Update indexes after removal
    const updatedServices = newServices.map((service, idx) => ({
      ...service,
      index: idx,
    }));

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: updatedServices,
    });
  };

  // Add new layer to a topo service
  const addTopoLayer = (topoIndex: number) => {
    const newServices = [...(settings?.Basemaps.topoServices || [])];
    const newLayer = {
      url: "",
      type: "ESRI_TILED",
      isOverlay: true,
    };

    newServices[topoIndex] = {
      ...newServices[topoIndex],
      layers: [...newServices[topoIndex].layers, newLayer],
    };

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: newServices,
    });
  };

  // Remove layer from a topo service
  const removeTopoLayer = (topoIndex: number, layerIndex: number) => {
    const newServices = [...(settings?.Basemaps.topoServices || [])];
    const newLayers = [...newServices[topoIndex].layers];
    newLayers.splice(layerIndex, 1);

    newServices[topoIndex] = {
      ...newServices[topoIndex],
      layers: newLayers,
    };

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: newServices,
    });
  };

  // Handle topo layer changes
  const handleTopoLayerChange = (topoIndex: number, layerIndex: number, field: string, value: string | boolean | number[]) => {
    const newServices = [...(settings?.Basemaps.topoServices || [])];
    const newLayers = [...newServices[topoIndex].layers];

    if (field === "fullExtent" && Array.isArray(value)) {
      newLayers[layerIndex] = {
        ...newLayers[layerIndex],
        [field]: value as [number, number, number, number],
      };
    } else {
      newLayers[layerIndex] = {
        ...newLayers[layerIndex],
        [field]: value,
      };
    }

    newServices[topoIndex] = {
      ...newServices[topoIndex],
      layers: newLayers,
    };

    updateBasemapSettings({
      ...settings!.Basemaps,
      topoServices: newServices,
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
        <button className={`tab ${activeTab === "topo" ? "tab-active" : ""}`} onClick={() => setActiveTab("topo")}>
          Topo Services
        </button>
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">General Basemap Settings</h2>

          <div>
            <label className="label">
              <span className="flex items-center gap-2">
                Default Button
                <HelpTooltip text="Sets the default basemap type that will be active when the application loads" />
              </span>
            </label>
            <select className="select select-bordered w-full" value={settings?.Basemaps.defaultButton || "topo"} onChange={(e) => handleDefaultButtonChange(e.target.value)}>
              <option value="topo">Topo</option>
              <option value="imagery">Imagery</option>
            </select>
          </div>

          <div>
            <label className="label">
              <span className="flex items-center gap-2">
                World Imagery Service URL
                <HelpTooltip text="URL for the world imagery service that provides global satellite imagery" />
              </span>
            </label>
            <ValidatedUrlInput value={settings?.Basemaps.worldImageryService || ""} onChange={(value) => handleWorldImageryChange(value)} placeholder="World Imagery Service URL" />
          </div>

          <h3 className="text-lg font-semibold mt-4 flex items-center gap-2">Street Service</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">
                <span className="flex items-center gap-2">
                  URL
                  <HelpTooltip text="URL for the street map service that provides road and street data" />
                </span>
              </label>
              <ValidatedUrlInput value={settings?.Basemaps.streetService?.url || ""} onChange={(value) => handleSpecialServiceChange("streetService", "url", value)} placeholder="Street Service URL" />
            </div>
            <div>
              <label className="label">
                <span className="flex items-center gap-2">
                  Full Extent [minX, minY, maxX, maxY]
                  <HelpTooltip text="The geographic extent of the street service in map coordinates (minX, minY, maxX, maxY)" />
                </span>
              </label>
              <input
                type="text"
                className="input input-bordered w-full"
                value={(settings?.Basemaps.streetService?.fullExtent || [0, 0, 0, 0]).join(", ")}
                onChange={(e) => {
                  const values = e.target.value.split(",").map((v) => parseFloat(v.trim()));
                  if (values.length === 4 && values.every((v) => !isNaN(v))) {
                    handleSpecialServiceChange("streetService", "fullExtent", values);
                  }
                }}
                placeholder="e.g., -180, -90, 180, 90"
              />
            </div>
          </div>

          <h3 className="text-lg font-semibold mt-4 flex items-center gap-2">Bathymetry Service</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">
                <span className="flex items-center gap-2">
                  URL
                  <HelpTooltip text="URL for the bathymetry service that provides underwater depth data" />
                </span>
              </label>
              <ValidatedUrlInput
                value={settings?.Basemaps.bathymetryService?.url || ""}
                onChange={(value) => handleSpecialServiceChange("bathymetryService", "url", value)}
                placeholder="Bathymetry Service URL"
              />
            </div>
            <div>
              <label className="label">
                <span className="flex items-center gap-2">
                  Full Extent [minX, minY, maxX, maxY]
                  <HelpTooltip text="The geographic extent of the bathymetry service in map coordinates (minX, minY, maxX, maxY)" />
                </span>
              </label>
              <input
                type="text"
                className="input input-bordered w-full"
                value={(settings?.Basemaps.bathymetryService?.fullExtent || [0, 0, 0, 0]).join(", ")}
                onChange={(e) => {
                  const values = e.target.value.split(",").map((v) => parseFloat(v.trim()));
                  if (values.length === 4 && values.every((v) => !isNaN(v))) {
                    handleSpecialServiceChange("bathymetryService", "fullExtent", values);
                  }
                }}
                placeholder="e.g., -180, -90, 180, 90"
              />
            </div>
          </div>
        </div>
      )}

      {/* Imagery Services */}
      {activeTab === "imagery" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              Imagery Services
              <HelpTooltip text="Imagery services provide aerial and satellite imagery for different years or sources" />
            </h2>
            <button className="btn btn-primary btn-sm" onClick={addImageryService}>
              Add Imagery Service
            </button>
          </div>

          <ul className="space-y-4">
            {settings?.Basemaps.imageryServices.map((service, index) => (
              <li key={index} className="p-4 border rounded-lg bg-white shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">{service.name || `Imagery ${index + 1}`}</h3>
                  <button className="btn btn-error btn-sm" onClick={() => removeImageryService(index)}>
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Name
                        <HelpTooltip text="Display name for this imagery service (e.g., year or source)" />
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
                        <HelpTooltip text="URL endpoint for the imagery service" />
                      </span>
                    </label>
                    <ValidatedUrlInput value={service.url || ""} onChange={(value) => handleImageryServiceChange(index, "url", value)} placeholder="Service URL" />
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Type
                        <HelpTooltip text="The type of imagery service (TileImage for standard tile services, XYZ for services using x/y/z coordinates)" />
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
                        <HelpTooltip text="The geographic extent of the imagery in map coordinates (minX, minY, maxX, maxY)" />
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

      {/* Topo Services */}
      {activeTab === "topo" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              Topo Services
              <HelpTooltip text="Topographic services provide map layers with terrain, roads, and other geographic features" />
            </h2>
            <button className="btn btn-primary btn-sm" onClick={addTopoService}>
              Add Topo Service
            </button>
          </div>

          <ul className="space-y-8">
            {settings?.Basemaps.topoServices.map((service, topoIndex) => (
              <li key={topoIndex} className="p-4 border rounded-lg bg-white shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">{service.name || `Topo ${topoIndex + 1}`}</h3>
                  <button className="btn btn-error btn-sm" onClick={() => removeTopoService(topoIndex)}>
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Name
                        <HelpTooltip text="Display name for this topographic service" />
                      </span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered w-full"
                      value={service.name || ""}
                      onChange={(e) => handleTopoServiceChange(topoIndex, "name", e.target.value)}
                      placeholder="Service Name"
                    />
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Image
                        <HelpTooltip text="Path to the thumbnail image representing this topographic style" />
                      </span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered w-full"
                      value={service.image || ""}
                      onChange={(e) => handleTopoServiceChange(topoIndex, "image", e.target.value)}
                      placeholder="Image Path"
                    />
                  </div>
                  <div>
                    <label className="label">
                      <span className="flex items-center gap-2">
                        Index
                        <HelpTooltip text="Display order for this topographic service (lower numbers appear first)" />
                      </span>
                    </label>
                    <input
                      type="number"
                      className="input input-bordered w-full"
                      value={service.index || 0}
                      onChange={(e) => handleTopoServiceChange(topoIndex, "index", parseInt(e.target.value))}
                      placeholder="Index"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium flex items-center gap-2">
                      Layers
                      <HelpTooltip text="Layers that make up this topographic service (can include multiple map layers stacked together)" />
                    </h4>
                    <button className="btn btn-secondary btn-sm" onClick={() => addTopoLayer(topoIndex)}>
                      Add Layer
                    </button>
                  </div>

                  <ul className="space-y-4">
                    {service.layers.map((layer, layerIndex) => (
                      <li key={layerIndex} className="p-3 border rounded bg-gray-50">
                        <div className="flex justify-between items-center mb-2">
                          <h5 className="font-medium">Layer {layerIndex + 1}</h5>
                          <button className="btn btn-error btn-xs" onClick={() => removeTopoLayer(topoIndex, layerIndex)}>
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="label">
                              <span className="flex items-center gap-2">
                                URL
                                <HelpTooltip text="URL endpoint for this map layer" />
                              </span>
                            </label>
                            <ValidatedUrlInput
                              value={layer.url || ""}
                              onChange={(value) => handleTopoLayerChange(topoIndex, layerIndex, "url", value)}
                              placeholder="Layer URL"
                              className="input input-bordered input-sm w-full"
                            />
                          </div>
                          <div>
                            <label className="label">
                              <span className="flex items-center gap-2">
                                Type
                                <HelpTooltip text="The type of map layer (ESRI_TILED for tile services, ESRI_VECTOR_TILED for vector tiles, SIMCOE_TILED for Simcoe County tiles, OSM for OpenStreetMap)" />
                              </span>
                            </label>
                            <select
                              className="select select-bordered select-sm w-full"
                              value={layer.type || "ESRI_TILED"}
                              onChange={(e) => handleTopoLayerChange(topoIndex, layerIndex, "type", e.target.value)}
                            >
                              <option value="ESRI_TILED">ESRI_TILED</option>
                              <option value="ESRI_VECTOR_TILED">ESRI_VECTOR_TILED</option>
                              <option value="SIMCOE_TILED">SIMCOE_TILED</option>
                              <option value="OSM">OSM</option>
                            </select>
                          </div>

                          {layer.type !== "OSM" && (
                            <>
                              <div className="col-span-2">
                                <label className="label">
                                  <span className="flex items-center gap-2">
                                    Full Extent (if applicable)
                                    <HelpTooltip text="The geographic extent of this layer in map coordinates (minX, minY, maxX, maxY)" />
                                  </span>
                                </label>
                                <input
                                  type="text"
                                  className="input input-bordered input-sm w-full"
                                  value={(layer.fullExtent || []).join(", ")}
                                  onChange={(e) => {
                                    const values = e.target.value.split(",").map((v) => parseFloat(v.trim()));
                                    if (values.length === 4 && values.every((v) => !isNaN(v))) {
                                      handleTopoLayerChange(topoIndex, layerIndex, "fullExtent", values);
                                    }
                                  }}
                                  placeholder="e.g., -180, -90, 180, 90"
                                />
                              </div>

                              {layer.type === "ESRI_VECTOR_TILED" && (
                                <div className="col-span-2">
                                  <label className="label">
                                    <span className="flex items-center gap-2">
                                      Root Path
                                      <HelpTooltip text="Path to the root JSON style file for vector tile services" />
                                    </span>
                                  </label>
                                  <ValidatedUrlInput
                                    value={layer.rootPath || ""}
                                    onChange={(value) => handleTopoLayerChange(topoIndex, layerIndex, "rootPath", value)}
                                    placeholder="Root Path"
                                    className="input input-bordered input-sm w-full"
                                  />
                                </div>
                              )}

                              <div className="col-span-2 grid grid-cols-3 gap-3">
                                <div>
                                  <label className="label">
                                    <span className="flex items-center gap-2">
                                      Min Zoom
                                      <HelpTooltip text="Minimum zoom level at which this layer is visible" />
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    className="input input-bordered input-sm w-full"
                                    value={layer.minZoom || ""}
                                    onChange={(e) => {
                                      const value = parseInt(e.target.value);
                                      handleTopoLayerChange(topoIndex, layerIndex, "minZoom", value ? [value] : []);
                                    }}
                                    placeholder="Min Zoom"
                                  />
                                </div>
                                <div>
                                  <label className="label">
                                    <span className="flex items-center gap-2">
                                      Max Zoom
                                      <HelpTooltip text="Maximum zoom level at which this layer is visible" />
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    className="input input-bordered input-sm w-full"
                                    value={layer.maxZoom || ""}
                                    onChange={(e) => {
                                      const value = parseInt(e.target.value);
                                      handleTopoLayerChange(topoIndex, layerIndex, "maxZoom", value ? [value] : []);
                                    }}
                                    placeholder="Max Zoom"
                                  />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 mt-8">
                                    <input
                                      type="checkbox"
                                      className="checkbox"
                                      checked={!!layer.isOverlay}
                                      onChange={(e) => handleTopoLayerChange(topoIndex, layerIndex, "isOverlay", e.target.checked)}
                                    />
                                    <span className="label-text flex items-center gap-2">
                                      Is Overlay
                                      <HelpTooltip text="When enabled, this layer will be drawn on top of other layers" />
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-2">
                                    <input
                                      type="checkbox"
                                      className="checkbox"
                                      checked={!!layer.excludePrint}
                                      onChange={(e) => handleTopoLayerChange(topoIndex, layerIndex, "excludePrint", e.target.checked)}
                                    />
                                    <span className="label-text flex items-center gap-2">
                                      Exclude Print
                                      <HelpTooltip text="When enabled, this layer will not be included in printed maps" />
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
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

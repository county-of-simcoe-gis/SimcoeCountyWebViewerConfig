import React, { useEffect, useState } from "react";
import { ThemeCommercialRealEstateType } from "@/interfaces/ThemeCommercialRealEstateType";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

interface CommercialRealEstateProps {
  themeName: string;
  themeComponent: {
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeCommercialRealEstateType;
  };
  onClose: () => void;
}

const CommercialRealEstate: React.FC<CommercialRealEstateProps> = ({ themeName, themeComponent, onClose }) => {
  const { settings, handleChange } = useSettingsStore();

  const [incentiveWfsUrl, setIncentiveWfsUrl] = useState<string>(
    themeComponent.config?.incentiveWfsUrl ||
      "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:Economic_Development_Property_Listings_Polygon_Theme&outputFormat=application/json&cql_filter=Incentive=%27Yes%27%20AND%20_imageurl%20IS%20NOT%20NULL"
  );
  const [polygonLayerName, setPolygonLayerName] = useState<string>(themeComponent.config?.polygonLayerName || "simcoe:Economic_Development_Property_Listings_Polygon_Theme");
  const [pointLayerName, setPointLayerName] = useState<string>(themeComponent.config?.pointLayerName || "simcoe:Economic_Development_Property_Listings_Theme");
  const [geoserverUrl, setGeoserverUrl] = useState<string>(themeComponent.config?.geoserverUrl || "https://opengis.simcoe.ca/geoserver/");
  const [toggleLayers, setToggleLayers] = useState<ThemeCommercialRealEstateType["toggleLayers"]>(
    themeComponent.config?.toggleLayers || [
      {
        serverUrl: "https://opengis.simcoe.ca/geoserver/",
        layerName: "simcoe:Economic Employment Districts",
        displayName: "Provincially Designated Employment Land",
        clickable: true,
        legendStyleName: "",
        visible: true,
        zIndex: 209,
        expanded: false,
        description: "",
      },
      {
        serverUrl: "https://opengis.simcoe.ca/geoserver/",
        layerName: "simcoe:Economic_Development_Business_Improvement_Area",
        displayName: "Business Improvement Area",
        clickable: true,
        legendStyleName: "",
        visible: true,
        zIndex: 208,
        expanded: false,
        description:
          "Housing Support Agencies help people who are looking for affordable rental housing or at risk of losing their current housing. Housing Support Agencies can help you learn what is available in the County to help you obtain and retain housing.",
      },
      {
        serverUrl: "https://opengis.simcoe.ca/geoserver/",
        layerName: "simcoe:Economic_Development_Municipal_Incentives",
        displayName: "Municipal Incentives",
        clickable: true,
        legendStyleName: "",
        visible: true,
        zIndex: 207,
        expanded: false,
        description:
          "Employment Ontario Employment Services are available across the County of Simcoe to help newcomers look for a job, plan their careers, explore starting their own business and obtain referrals to community programs and services.",
      },
    ]
  );

  useEffect(() => {
    setIncentiveWfsUrl(
      themeComponent.config?.incentiveWfsUrl ||
        "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:Economic_Development_Property_Listings_Polygon_Theme&outputFormat=application/json&cql_filter=Incentive=%27Yes%27%20AND%20_imageurl%20IS%20NOT%20NULL"
    );
    setPolygonLayerName(themeComponent.config?.polygonLayerName || "simcoe:Economic_Development_Property_Listings_Polygon_Theme");
    setPointLayerName(themeComponent.config?.pointLayerName || "simcoe:Economic_Development_Property_Listings_Theme");
    setGeoserverUrl(themeComponent.config?.geoserverUrl || "https://opengis.simcoe.ca/geoserver/");
    setToggleLayers(
      themeComponent.config?.toggleLayers || [
        {
          serverUrl: "https://opengis.simcoe.ca/geoserver/",
          layerName: "simcoe:Economic Employment Districts",
          displayName: "Provincially Designated Employment Land",
          clickable: true,
          legendStyleName: "",
          visible: true,
          zIndex: 209,
          expanded: false,
          description: "",
        },
        {
          serverUrl: "https://opengis.simcoe.ca/geoserver/",
          layerName: "simcoe:Economic_Development_Business_Improvement_Area",
          displayName: "Business Improvement Area",
          clickable: true,
          legendStyleName: "",
          visible: true,
          zIndex: 208,
          expanded: false,
          description:
            "Housing Support Agencies help people who are looking for affordable rental housing or at risk of losing their current housing. Housing Support Agencies can help you learn what is available in the County to help you obtain and retain housing.",
        },
        {
          serverUrl: "https://opengis.simcoe.ca/geoserver/",
          layerName: "simcoe:Economic_Development_Municipal_Incentives",
          displayName: "Municipal Incentives",
          clickable: true,
          legendStyleName: "",
          visible: true,
          zIndex: 207,
          expanded: false,
          description:
            "Employment Ontario Employment Services are available across the County of Simcoe to help newcomers look for a job, plan their careers, explore starting their own business and obtain referrals to community programs and services.",
        },
      ]
    );
  }, [themeComponent]);

  const handleCRESettingChange = (key: keyof ThemeCommercialRealEstateType, value: string | ThemeCommercialRealEstateType["toggleLayers"]) => {
    // Create a new config object using current state values
    const newConfig = {
      incentiveWfsUrl,
      polygonLayerName,
      pointLayerName,
      geoserverUrl,
      toggleLayers,
      [key]: value,
    };

    const updatedComponent = {
      ...themeComponent,
      config: newConfig,
    };

    const existingComponents = settings?.Themes.sidebarThemeComponents || [];
    const componentIndex = existingComponents.findIndex((t) => t.componentName === themeComponent.componentName);

    let updatedComponents;
    if (componentIndex >= 0) {
      updatedComponents = existingComponents.map((comp, index) => (index === componentIndex ? updatedComponent : comp));
    } else {
      updatedComponents = [...existingComponents, updatedComponent];
    }

    const updatedSettings = {
      ...settings!,
      Themes: {
        ...settings?.Themes,
        sidebarThemeComponents: updatedComponents,
      },
    } as SettingsType;

    handleChange(updatedSettings);
  };

  const validateUrl = (url: string): string => {
    if (!url.trim()) {
      return "URL is required";
    }

    try {
      const urlObj = new URL(url);
      if (urlObj.protocol !== "https:") {
        return "URL must start with https://";
      }
    } catch {
      return "Invalid URL format";
    }

    return "";
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Commercial Real Estate Settings for {themeName}</h2>
      <div className="space-y-4">
        <div className="form-control">
          <label className="label" htmlFor="incentiveWfsUrl">
            <span className="label-text flex items-center gap-2">
              Incentive WFS URL
              <div className="tooltip tooltip-right" data-tip="URL for the WFS service with incentive properties">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
            </span>
          </label>
          <input
            id="incentiveWfsUrl"
            type="text"
            className={`input input-bordered ${validateUrl(incentiveWfsUrl) !== "" ? "input-error" : ""}`}
            value={incentiveWfsUrl}
            onChange={(e) => {
              const newValue = e.target.value;
              setIncentiveWfsUrl(newValue);
              handleCRESettingChange("incentiveWfsUrl", newValue);
            }}
          />
          {validateUrl(incentiveWfsUrl) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateUrl(incentiveWfsUrl)}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label" htmlFor="polygonLayerName">
            <span className="label-text flex items-center gap-2">
              Polygon Layer Name
              <div className="tooltip" data-tip="Name of the polygon layer for property listings">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
            </span>
          </label>
          <input
            id="polygonLayerName"
            type="text"
            className="input input-bordered"
            value={polygonLayerName}
            onChange={(e) => {
              const newValue = e.target.value;
              setPolygonLayerName(newValue);
              handleCRESettingChange("polygonLayerName", newValue);
            }}
          />
        </div>

        <div className="form-control">
          <label className="label" htmlFor="pointLayerName">
            <span className="label-text flex items-center gap-2">
              Point Layer Name
              <div className="tooltip" data-tip="Name of the point layer for property listings">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
            </span>
          </label>
          <input
            id="pointLayerName"
            type="text"
            className="input input-bordered"
            value={pointLayerName}
            onChange={(e) => {
              const newValue = e.target.value;
              setPointLayerName(newValue);
              handleCRESettingChange("pointLayerName", newValue);
            }}
          />
        </div>

        <div className="form-control">
          <label className="label" htmlFor="geoserverUrl">
            <span className="label-text flex items-center gap-2">
              Geoserver URL
              <div className="tooltip" data-tip="Base URL for the Geoserver instance">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
            </span>
          </label>
          <input
            id="geoserverUrl"
            type="text"
            className={`input input-bordered ${validateUrl(geoserverUrl) !== "" ? "input-error" : ""}`}
            value={geoserverUrl}
            onChange={(e) => {
              const newValue = e.target.value;
              setGeoserverUrl(newValue);
              handleCRESettingChange("geoserverUrl", newValue);
            }}
          />
          {validateUrl(geoserverUrl) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateUrl(geoserverUrl)}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              Toggle Layers
              <div className="tooltip" data-tip="Layers that can be toggled on/off in the theme">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
            </span>
          </label>
          <div className="bg-base-200 p-2 rounded-lg">
            {(toggleLayers || []).map((layer, index) => (
              <div key={index} className="mb-4 p-3 bg-base-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-medium">Layer {index + 1}</h4>
                  <button
                    className="btn btn-sm btn-error"
                    onClick={() => {
                      const newLayers = [...(toggleLayers || [])];
                      newLayers.splice(index, 1);
                      setToggleLayers(newLayers);
                      handleCRESettingChange("toggleLayers", newLayers);
                    }}
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Server URL</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.serverUrl}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].serverUrl = e.target.value;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Layer Name</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.layerName}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].layerName = e.target.value;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Display Name</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.displayName}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].displayName = e.target.value;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Z-Index</span>
                    </label>
                    <input
                      type="number"
                      className="input input-bordered input-sm"
                      value={layer.zIndex}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].zIndex = parseInt(e.target.value);
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                  </div>
                </div>

                <div className="form-control mt-2">
                  <label className="label">
                    <span className="label-text">Description</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered h-20"
                    value={layer.description}
                    onChange={(e) => {
                      const newLayers = [...(toggleLayers || [])];
                      newLayers[index].description = e.target.value;
                      setToggleLayers(newLayers);
                      handleCRESettingChange("toggleLayers", newLayers);
                    }}
                  />
                </div>

                <div className="flex flex-wrap gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={layer.clickable}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].clickable = e.target.checked;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                    <span>Clickable</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={layer.visible}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].visible = e.target.checked;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                    <span>Visible</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={layer.expanded}
                      onChange={(e) => {
                        const newLayers = [...(toggleLayers || [])];
                        newLayers[index].expanded = e.target.checked;
                        setToggleLayers(newLayers);
                        handleCRESettingChange("toggleLayers", newLayers);
                      }}
                    />
                    <span>Expanded</span>
                  </label>
                </div>
              </div>
            ))}

            <button
              className="btn btn-primary btn-sm w-full"
              onClick={() => {
                const newLayer = {
                  serverUrl: "https://opengis.simcoe.ca/geoserver/",
                  layerName: "",
                  displayName: "New Layer",
                  clickable: true,
                  legendStyleName: "",
                  visible: true,
                  zIndex: 200,
                  expanded: false,
                  description: "",
                };
                const newLayers = [...(toggleLayers || []), newLayer];
                setToggleLayers(newLayers);
                handleCRESettingChange("toggleLayers", newLayers);
              }}
            >
              Add Layer
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommercialRealEstate;

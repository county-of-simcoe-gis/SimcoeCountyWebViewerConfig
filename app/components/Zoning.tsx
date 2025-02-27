import React, { useEffect, useState } from "react";
import { ThemeZoningType } from "@/interfaces/ThemeZoningType";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

interface ZoningProps {
  themeName: string;
  themeComponent: {
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeZoningType;
  };
  onClose: () => void;
}

const Zoning: React.FC<ZoningProps> = ({ themeName, themeComponent, onClose }) => {
  const { settings, handleChange } = useSettingsStore();

  const [themeColor, setThemeColor] = useState<string>(themeComponent.config?.themeColor || "#C9E7F9");
  const [termsUrl, setTermsUrl] = useState<string>(themeComponent.config?.termsUrl || "");
  const [byLawUrl, setByLawUrl] = useState<string>(themeComponent.config?.byLawUrl || "");
  const [contactUsEmail, setContactUsEmail] = useState<string>(themeComponent.config?.contactUsEmail || "");
  const [queryLayers, setQueryLayers] = useState<ThemeZoningType["queryLayers"]>(
    themeComponent.config?.queryLayers || [
      {
        title: "Zoning",
        featureTitleColumn: "label",
        url: "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:zoning&outputFormat=application/json",
        geom: "geom",
      },
    ]
  );

  useEffect(() => {
    setThemeColor(themeComponent.config?.themeColor || "#C9E7F9");
    setTermsUrl(themeComponent.config?.termsUrl || "");
    setByLawUrl(themeComponent.config?.byLawUrl || "");
    setContactUsEmail(themeComponent.config?.contactUsEmail || "");
    setQueryLayers(
      themeComponent.config?.queryLayers || [
        {
          title: "Zoning",
          featureTitleColumn: "label",
          url: "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:zoning&outputFormat=application/json",
          geom: "geom",
        },
      ]
    );
  }, [themeComponent]);

  const handleZoningSettingChange = (key: keyof ThemeZoningType, value: string | ThemeZoningType["queryLayers"]) => {
    // Create a new config object using current state values
    const newConfig = {
      themeColor,
      termsUrl,
      byLawUrl,
      contactUsEmail,
      queryLayers,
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
      return "";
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

  const validateEmail = (email: string): string => {
    if (!email.trim()) {
      return "";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Invalid email format";
    }

    return "";
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Zoning Settings for {themeName}</h2>
      <div className="space-y-4">
        <div className="form-control">
          <label className="label" htmlFor="themeColor">
            <span className="label-text flex items-center gap-2">
              Theme Color
              <div className="tooltip tooltip-right" data-tip="Color used for the theme's UI elements">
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
          <div className="flex gap-2 items-center">
            <input
              id="themeColor"
              type="color"
              className="input input-bordered h-10 w-20"
              value={themeColor}
              onChange={(e) => {
                const newValue = e.target.value;
                setThemeColor(newValue);
                handleZoningSettingChange("themeColor", newValue);
              }}
            />
            <input
              type="text"
              className="input input-bordered flex-1"
              value={themeColor}
              data-testid="theme-color-input"
              onChange={(e) => {
                const newValue = e.target.value;
                setThemeColor(newValue);
                handleZoningSettingChange("themeColor", newValue);
              }}
            />
          </div>
        </div>

        <div className="form-control">
          <label className="label" htmlFor="termsUrl">
            <span className="label-text flex items-center gap-2">
              Terms URL
              <div className="tooltip" data-tip="URL to the terms of use document">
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
            id="termsUrl"
            type="text"
            className={`input input-bordered ${validateUrl(termsUrl) !== "" ? "input-error" : ""}`}
            value={termsUrl}
            onChange={(e) => {
              const newValue = e.target.value;
              setTermsUrl(newValue);
              handleZoningSettingChange("termsUrl", newValue);
            }}
          />
          {validateUrl(termsUrl) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateUrl(termsUrl)}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label" htmlFor="byLawUrl">
            <span className="label-text flex items-center gap-2">
              By-Law URL
              <div className="tooltip" data-tip="URL to the by-law document">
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
            id="byLawUrl"
            type="text"
            className={`input input-bordered ${validateUrl(byLawUrl) !== "" ? "input-error" : ""}`}
            value={byLawUrl}
            onChange={(e) => {
              const newValue = e.target.value;
              setByLawUrl(newValue);
              handleZoningSettingChange("byLawUrl", newValue);
            }}
          />
          {validateUrl(byLawUrl) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateUrl(byLawUrl)}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label" htmlFor="contactUsEmail">
            <span className="label-text flex items-center gap-2">
              Contact Us Email
              <div className="tooltip" data-tip="Email address for contact inquiries">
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
            id="contactUsEmail"
            type="email"
            className={`input input-bordered ${validateEmail(contactUsEmail) !== "" ? "input-error" : ""}`}
            value={contactUsEmail}
            onChange={(e) => {
              const newValue = e.target.value;
              setContactUsEmail(newValue);
              handleZoningSettingChange("contactUsEmail", newValue);
            }}
          />
          {validateEmail(contactUsEmail) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateEmail(contactUsEmail)}</span>
            </label>
          )}
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              Query Layers
              <div className="tooltip" data-tip="Layers that can be queried in the theme">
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
            {(queryLayers || []).map((layer, index) => (
              <div key={index} className="mb-4 p-3 bg-base-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-medium">Layer {index + 1}</h4>
                  <button
                    className="btn btn-sm btn-error"
                    onClick={() => {
                      const newLayers = [...(queryLayers || [])];
                      newLayers.splice(index, 1);
                      setQueryLayers(newLayers);
                      handleZoningSettingChange("queryLayers", newLayers);
                    }}
                  >
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Title</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.title}
                      onChange={(e) => {
                        const newLayers = [...(queryLayers || [])];
                        newLayers[index].title = e.target.value;
                        setQueryLayers(newLayers);
                        handleZoningSettingChange("queryLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Feature Title Column</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.featureTitleColumn}
                      onChange={(e) => {
                        const newLayers = [...(queryLayers || [])];
                        newLayers[index].featureTitleColumn = e.target.value;
                        setQueryLayers(newLayers);
                        handleZoningSettingChange("queryLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control col-span-2">
                    <label className="label">
                      <span className="label-text">URL</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.url}
                      onChange={(e) => {
                        const newLayers = [...(queryLayers || [])];
                        newLayers[index].url = e.target.value;
                        setQueryLayers(newLayers);
                        handleZoningSettingChange("queryLayers", newLayers);
                      }}
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Geometry Field</span>
                    </label>
                    <input
                      type="text"
                      className="input input-bordered input-sm"
                      value={layer.geom}
                      onChange={(e) => {
                        const newLayers = [...(queryLayers || [])];
                        newLayers[index].geom = e.target.value;
                        setQueryLayers(newLayers);
                        handleZoningSettingChange("queryLayers", newLayers);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              className="btn btn-primary btn-sm w-full"
              onClick={() => {
                const newLayer = {
                  title: "New Layer",
                  featureTitleColumn: "label",
                  url: "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:zoning&outputFormat=application/json",
                  geom: "geom",
                };
                const newLayers = [...(queryLayers || []), newLayer];
                setQueryLayers(newLayers);
                handleZoningSettingChange("queryLayers", newLayers);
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

export default Zoning;

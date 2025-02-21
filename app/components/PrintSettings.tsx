import React, { useEffect, useState } from "react";
import { ToolPrintType } from "@/interfaces/ToolPrintType";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

interface PrintSettingsProps {
  toolName: string;
  toolComponent: {
    id: number;
    componentName: string;
    disable: boolean;
    config?: ToolPrintType;
  };
  onClose: () => void;
}

const PrintSettings: React.FC<PrintSettingsProps> = ({ toolName, toolComponent, onClose }) => {
  const { settings, handleChange } = useSettingsStore();

  const [mapTitle, setMapTitle] = useState<string>(toolComponent.config?.mapTitle || "");
  const [logoUrl, setLogoUrl] = useState<string>(toolComponent.config?.printLogo || "");
  const [termsOfUse, setTermsOfUse] = useState<string>(toolComponent.config?.termsOfUse || "");

  useEffect(() => {
    setMapTitle(toolComponent.config?.mapTitle || "");
    setLogoUrl(toolComponent.config?.printLogo || "");
    setTermsOfUse(toolComponent.config?.termsOfUse || "");
  }, [toolComponent]);

  const handlePrintSettingChange = (key: keyof ToolPrintType, value: string | boolean) => {
    // Create a new config object using current state values
    const newConfig = {
      mapTitle: mapTitle,
      printLogo: logoUrl,
      termsOfUse: termsOfUse,
      [key]: value,
    };

    const updatedComponent = {
      ...toolComponent,
      config: newConfig,
    };

    const existingComponents = settings?.Tools.sidebarToolComponents || [];
    const componentIndex = existingComponents.findIndex((t) => t.componentName === toolComponent.componentName);

    let updatedComponents;
    if (componentIndex >= 0) {
      updatedComponents = existingComponents.map((comp, index) => (index === componentIndex ? updatedComponent : comp));
    } else {
      updatedComponents = [...existingComponents, updatedComponent];
    }

    const updatedSettings = {
      ...settings!,
      Tools: {
        ...settings?.Tools,
        sidebarToolComponents: updatedComponents,
      },
    } as SettingsType;

    handleChange(updatedSettings);
  };

  const validateLogoUrl = (url: string): string => {
    if (!url.trim()) {
      return "Logo URL is required";
    }

    if (url.toLowerCase().startsWith("http:")) {
      return "URL must use HTTPS";
    }

    if (url.toLowerCase().startsWith("https:")) {
      try {
        const urlObj = new URL(url);
        const validExtensions = [".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff"];
        if (!validExtensions.some((ext) => urlObj.pathname.toLowerCase().endsWith(ext.toLowerCase()))) {
          return "URL must point to a valid image file (png, jpg, gif, bmp, tif)";
        }
      } catch {
        return "Invalid URL format";
      }
    }

    return "";
  };

  const isValidLogoUrl = (url: string): boolean => {
    return url.trim() !== "" && validateLogoUrl(url) === "";
  };

  const validateTermsOfUseUrl = (url: string): string => {
    // If empty, it's valid (since it's optional)
    if (!url.trim()) {
      return "";
    }

    // Check for HTTPS if user has started typing
    if (!url.toLowerCase().startsWith("https:")) {
      return "URL must use HTTPS";
    }

    try {
      new URL(url);
    } catch {
      return "Invalid URL format";
    }

    return "";
  };

  // const isValidTermsOfUseUrl = (url: string): boolean => {
  //   return url.trim() !== "" && validateTermsOfUseUrl(url) === "";
  // };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Print Settings for {toolName}</h2>
      <div className="space-y-4">
        <div className="form-control">
          <label className="label" htmlFor="mapTitle">
            <span className="label-text flex items-center gap-2">
              Map Title
              <div className="tooltip tooltip-right" data-tip="This will be the header title at the top of the map">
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
            id="mapTitle"
            type="text"
            className="input input-bordered"
            value={mapTitle}
            onChange={(e) => {
              const newValue = e.target.value;
              setMapTitle(newValue);
              handlePrintSettingChange("mapTitle", newValue);
            }}
          />
        </div>

        <div className="form-control">
          <label className="label" htmlFor="printLogo">
            <span className="label-text flex items-center gap-2">
              Print Logo URL
              <div className="tooltip" data-tip="Enter a URL that points to an image that will be included in your printed maps">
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
            id="printLogo"
            type="text"
            className={`input input-bordered ${validateLogoUrl(logoUrl) !== "" ? "input-error" : ""}`}
            value={logoUrl}
            onChange={(e) => {
              const newValue = e.target.value;
              setLogoUrl(newValue);
              handlePrintSettingChange("printLogo", newValue);
            }}
          />
          {validateLogoUrl(logoUrl) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateLogoUrl(logoUrl)}</span>
            </label>
          )}
          {isValidLogoUrl(logoUrl) && (
            <div className="mt-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={logoUrl}
                src={logoUrl}
                alt="Logo preview"
                className="max-h-32 object-contain border rounded-lg p-2"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                  target.nextElementSibling?.classList.remove("hidden");
                }}
                onLoad={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "block";
                  target.nextElementSibling?.classList.add("hidden");
                }}
                style={{ display: "block" }}
              />
              <div className="hidden text-error text-sm mt-1">Failed to load image preview</div>
            </div>
          )}
        </div>

        <div className="form-control">
          <label className="label" htmlFor="termsOfUse">
            <span className="label-text flex items-center gap-2">
              Terms of Use
              <div className="tooltip" data-tip="Enter a URL to the Terms of Use your Organization wishes to display at the bottom of the map">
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
            id="termsOfUse"
            type="text"
            className={`input input-bordered ${validateTermsOfUseUrl(termsOfUse) !== "" ? "input-error" : ""}`}
            value={termsOfUse}
            onChange={(e) => {
              const newValue = e.target.value;
              setTermsOfUse(newValue);
              handlePrintSettingChange("termsOfUse", newValue);
            }}
          />
          {validateTermsOfUseUrl(termsOfUse) !== "" && (
            <label className="label">
              <span className="label-text-alt text-error">{validateTermsOfUseUrl(termsOfUse)}</span>
            </label>
          )}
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

export default PrintSettings;

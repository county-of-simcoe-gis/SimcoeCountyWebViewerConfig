import React, { useEffect, useState } from "react";
import { MyMapSettingsType } from "../interfaces/MyMapSettingsType";

interface MyMapsSettingsProps {
  settings: MyMapSettingsType;
  onSettingsChange?: (settings: MyMapSettingsType) => void;
}

const MyMapsSettings: React.FC<MyMapsSettingsProps> = ({ settings, onSettingsChange }) => {
  const defaultSettings: MyMapSettingsType = {
    hideMyMaps: false,
    mailingLabelUsePartnerData: false,
    drawingOptionsToolsMenuVisibility: {
      "sc-floating-menu-feature-report": false,
      "sc-floating-menu-buffer": false,
      "sc-floating-menu-measure": false,
      "sc-floating-menu-symbolizer": false,
      "sc-floating-menu-zoomto": false,
      "sc-floating-menu-delete": false,
      "sc-floating-menu-geometry": false,
      "sc-floating-menu-export": false,
      "sc-floating-menu-export-to-kml": false,
      "sc-floating-menu-export-to-esrijson": false,
      "sc-floating-menu-export-to-geojson": false,
      "sc-floating-menu-report-problem": false,
      "sc-floating-menu-identify": false,
    },
  };

  const [settingsWithDefaults, setSettingsWithDefaults] = useState<MyMapSettingsType>(defaultSettings);

  // Update local state when props change
  useEffect(() => {
    const newSettings = {
      hideMyMaps: settings.hideMyMaps ?? defaultSettings.hideMyMaps,
      mailingLabelUsePartnerData: settings.mailingLabelUsePartnerData ?? defaultSettings.mailingLabelUsePartnerData,
      drawingOptionsToolsMenuVisibility: {
        ...defaultSettings.drawingOptionsToolsMenuVisibility,
        ...(settings.drawingOptionsToolsMenuVisibility || {}),
      },
    };

    setSettingsWithDefaults(newSettings);
  }, [settings]);

  // Notify parent component of changes
  const notifyChanges = (updatedSettings: MyMapSettingsType) => {
    if (onSettingsChange) {
      onSettingsChange(updatedSettings);
    } else {
      console.warn("No onSettingsChange callback provided to MyMapsSettings component");
    }
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;

    if (name === "hideMyMaps" || name === "mailingLabelUsePartnerData") {
      const updatedSettings = {
        ...settingsWithDefaults,
        [name]: checked,
      };
      setSettingsWithDefaults(updatedSettings);
      notifyChanges(updatedSettings);
    } else {
      // For drawingOptionsToolsMenuVisibility options
      const menuKey = name as keyof typeof settingsWithDefaults.drawingOptionsToolsMenuVisibility;
      const updatedSettings = {
        ...settingsWithDefaults,
        drawingOptionsToolsMenuVisibility: {
          ...settingsWithDefaults.drawingOptionsToolsMenuVisibility,
          [menuKey]: checked,
        },
      };
      setSettingsWithDefaults(updatedSettings);
      notifyChanges(updatedSettings);
    }
  };

  // Helper function to format the label
  const formatLabel = (key: string): string => {
    if (key === "hideMyMaps") return "Hide My Maps";

    // Remove the prefix and convert to title case
    const featureName = key
      .replace("sc-floating-menu-", "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    return `Hide ${featureName}`;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <form>
        <div className="mb-2">
          <label className="flex items-center cursor-pointer">
            <input type="checkbox" name="hideMyMaps" checked={settingsWithDefaults.hideMyMaps} onChange={handleCheckboxChange} className="checkbox checkbox-sm mr-2" />
            <span className="label-text">Hide My Maps</span>
          </label>
        </div>

        <div className="mb-2">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="mailingLabelUsePartnerData"
              checked={settingsWithDefaults.mailingLabelUsePartnerData ?? true}
              onChange={handleCheckboxChange}
              className="checkbox checkbox-sm mr-2"
            />
            <span className="label-text">Use Partner Data for Mailing Labels</span>
          </label>
        </div>

        <h3 className="font-bold mt-4 mb-2">Drawing Options Visibility</h3>

        {Object.keys(settingsWithDefaults.drawingOptionsToolsMenuVisibility).map((key) => (
          <div className="mb-2" key={key}>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name={key}
                checked={settingsWithDefaults.drawingOptionsToolsMenuVisibility[key as keyof typeof settingsWithDefaults.drawingOptionsToolsMenuVisibility]}
                onChange={handleCheckboxChange}
                className="checkbox checkbox-sm mr-2"
              />
              <span className="label-text">{formatLabel(key)}</span>
            </label>
          </div>
        ))}
      </form>
    </div>
  );
};

export default MyMapsSettings;

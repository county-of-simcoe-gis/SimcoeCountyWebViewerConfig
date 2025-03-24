import React, { useEffect, useState } from "react";
import { MyMapSettingsType } from "../interfaces/MyMapSettingsType";
import RevertButton from "./RevertButton";
import { useSettingsStore } from "@/stores/settingsStore";
import Tooltip from "./Tooltip";

interface MyMapsSettingsProps {
  settings: MyMapSettingsType;
  onSettingsChange?: (settings: MyMapSettingsType) => void;
}

const MyMapsSettings: React.FC<MyMapsSettingsProps> = ({ settings, onSettingsChange }) => {
  const { changedFields, settings: storeSettings } = useSettingsStore();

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

  // Update local state when props change OR when store settings change (after a revert)
  useEffect(() => {
    // First priority: use store values if available (to get reverted values)
    const storeMyMaps = storeSettings?.MyMaps;

    // Second priority: use props
    // Third priority: use defaults
    const newSettings = {
      hideMyMaps: storeMyMaps?.hideMyMaps ?? settings.hideMyMaps ?? defaultSettings.hideMyMaps,
      mailingLabelUsePartnerData: storeMyMaps?.mailingLabelUsePartnerData ?? settings.mailingLabelUsePartnerData ?? defaultSettings.mailingLabelUsePartnerData,
      drawingOptionsToolsMenuVisibility: {
        ...defaultSettings.drawingOptionsToolsMenuVisibility,
        ...(settings.drawingOptionsToolsMenuVisibility || {}),
        ...(storeMyMaps?.drawingOptionsToolsMenuVisibility || {}),
      },
    };

    setSettingsWithDefaults(newSettings);

    // When the store settings change and we update the local state,
    // notify the parent component to keep everything in sync
    if (storeMyMaps && onSettingsChange && JSON.stringify(newSettings) !== JSON.stringify(settings)) {
      onSettingsChange(newSettings);
    }
  }, [settings, storeSettings]);

  // Notify parent component of changes
  const notifyChanges = (updatedSettings: MyMapSettingsType) => {
    if (onSettingsChange) {
      onSettingsChange(updatedSettings);

      // Log changedFields after the change
      console.log("Changed fields in store:", Array.from(changedFields));
    } else {
      console.warn("No onSettingsChange callback provided to MyMapsSettings component");
    }
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;

    console.log("Checkbox changed:", { name, checked });
    console.log("Current settings before update:", settingsWithDefaults);

    if (name === "hideMyMaps" || name === "mailingLabelUsePartnerData") {
      const updatedSettings = {
        ...settingsWithDefaults,
        [name]: checked,
      };
      setSettingsWithDefaults(updatedSettings);
      console.log("Updated settings (top-level):", updatedSettings);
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
      console.log("Updated settings (drawingOptions):", updatedSettings);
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
        <div className="flex flex-col">
          <div className="form-control mb-4">
            <label className="label cursor-pointer justify-start gap-2" htmlFor="hideMyMaps">
              <span className="label-text flex items-center gap-2">
                Hide My Maps
                <RevertButton field="MyMaps.hideMyMaps" />
              </span>
              <Tooltip text="This will hide the My Maps tab in the Sidebar" />
              <input id="hideMyMaps" name="hideMyMaps" className="toggle toggle-primary ml-auto" type="checkbox" checked={settingsWithDefaults.hideMyMaps || false} onChange={handleCheckboxChange} />
            </label>
          </div>
        </div>

        <div className="form-control mb-4">
          <label className="label cursor-pointer justify-start gap-2" htmlFor="mailingLabelUsePartnerData">
            <span className="label-text flex items-center gap-2">
              Use Partner Data for Mailing Labels
              <RevertButton field="MyMaps.mailingLabelUsePartnerData" />
            </span>
            <Tooltip text="When enabled, will use partner data sources for mailing label generation" />
            <input
              id="mailingLabelUsePartnerData"
              name="mailingLabelUsePartnerData"
              className="toggle toggle-primary ml-auto"
              type="checkbox"
              checked={settingsWithDefaults.mailingLabelUsePartnerData ?? true}
              onChange={handleCheckboxChange}
            />
          </label>
        </div>

        <h3 className="font-bold mt-4 mb-2 flex items-center gap-2">
          Drawing Options Visibility
          <Tooltip text="Controls which drawing tools are visible when drawing shapes on the map" />
        </h3>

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
              <span className="label-text flex items-center gap-2">
                {formatLabel(key)}
                <RevertButton field={`MyMaps.drawingOptionsToolsMenuVisibility.${key}`} />
              </span>
            </label>
          </div>
        ))}
      </form>
    </div>
  );
};

export default MyMapsSettings;

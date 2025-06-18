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
      "sc-floating-menu-buffer": true,
      "sc-floating-menu-measure": true,
      "sc-floating-menu-symbolizer": true,
      "sc-floating-menu-zoomto": true,
      "sc-floating-menu-delete": true,
      "sc-floating-menu-geometry": true,
      "sc-floating-menu-export": true,
      "sc-floating-menu-export-to-kml": true,
      "sc-floating-menu-export-to-esrijson": true,
      "sc-floating-menu-export-to-geojson": true,
      "sc-floating-menu-report-problem": true,
      "sc-floating-menu-identify": true,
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
          [menuKey]: !checked,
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

    switch (key) {
      case "sc-floating-menu-feature-report":
        return "Hide Feature Report";
      case "sc-floating-menu-buffer":
        return "Hide Buffer";
      case "sc-floating-menu-measure":
        return "Hide Measure";
      case "sc-floating-menu-symbolizer":
        return "Hide Symbolizer";
      case "sc-floating-menu-zoomto":
        return "Hide Zoom to";
      case "sc-floating-menu-delete":
        return "Hide Delete";
      case "sc-floating-menu-geometry":
        return "Hide Geometry";
      case "sc-floating-menu-export":
        return "Hide Export";
      case "sc-floating-menu-export-to-kml":
        return "Hide Export to KML";
      case "sc-floating-menu-export-to-esrijson":
        return "Hide Export to EsriJSON";
      case "sc-floating-menu-export-to-geojson":
        return "Hide Export to GeoJSON";
      case "sc-floating-menu-report-problem":
        return "Hide Report Problem";
      case "sc-floating-menu-identify":
        return "Hide Identify";
      default:
        return `Hide ${key}`;
    }
  };

  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-sm">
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
            <Tooltip text="When enabled, will use partner data imported from Municipal MailingList folder for mailing label generation (Z:\Shared\MailingList\MailingList.xlsx)" />
            <input
              id="mailingLabelUsePartnerData"
              name="mailingLabelUsePartnerData"
              className="toggle toggle-primary ml-auto"
              type="checkbox"
              checked={settingsWithDefaults.mailingLabelUsePartnerData || false}
              onChange={handleCheckboxChange}
            />
          </label>
        </div>

        <h3 className="font-bold mt-4 mb-2 flex items-center gap-2">
          Drawing Options Visibility
          <Tooltip text="Controls which drawing tools are visible when drawing shapes on the map" />
        </h3>

        {Object.keys(settingsWithDefaults.drawingOptionsToolsMenuVisibility).map((key) => {
          // Check if this is a sub-export option that should be disabled
          const isSubExportOption = key.includes("export-to-");
          const exportHidden = settingsWithDefaults.drawingOptionsToolsMenuVisibility["sc-floating-menu-export"] === false;
          const shouldDisable = isSubExportOption && exportHidden;

          return (
            <div className="mb-2" key={key}>
              <label className={`flex items-center ${shouldDisable ? "opacity-50" : "cursor-pointer"}`}>
                <span className="label-text flex items-center gap-2">
                  {formatLabel(key)}
                  <RevertButton field={`MyMaps.drawingOptionsToolsMenuVisibility.${key}`} />
                </span>
                <input
                  type="checkbox"
                  name={key}
                  checked={settingsWithDefaults.drawingOptionsToolsMenuVisibility[key as keyof typeof settingsWithDefaults.drawingOptionsToolsMenuVisibility] === false}
                  onChange={handleCheckboxChange}
                  className="toggle toggle-primary ml-auto"
                  disabled={shouldDisable}
                />
              </label>
              {shouldDisable && <div className="text-xs text-gray-500 ml-6">Disabled while Export is hidden</div>}
            </div>
          );
        })}
      </form>
    </div>
  );
};

export default MyMapsSettings;

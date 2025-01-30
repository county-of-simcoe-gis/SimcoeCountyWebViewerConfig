import React, { useEffect, useState } from "react";
import { MyMapSettingsType } from "../interfaces/MyMapSettingsType";
interface MyMapsSettingsProps {
  settings: MyMapSettingsType;
}

const MyMapsSettings: React.FC<MyMapsSettingsProps> = ({ settings }) => {
  const defaultSettings = {
    hideMyMaps: false,
    feature_report: false,
    buffer: false,
    measure: false,
    symbolizer: false,
    zoomto: false,
    delete: false,
    geometry: false,
    export: false,
    export_kml: false,
    export_esrijson: false,
    export_geojson: false,
    report_problem: false,
    identify: false,
  };
  const [settingsWithDefaults, setSettingsWithDefaults] = useState(defaultSettings);

  useEffect(() => {
    setSettingsWithDefaults({
      ...defaultSettings,
      ...settings,
    });
  }, [settings]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <form>
        {Object.keys(settingsWithDefaults).map((key) => (
          <div className="form-control mb-4" key={key}>
            <label className="label cursor-pointer">
              <span className="label-text">{key.replace(/_/g, " ")}</span>
              <input type="checkbox" name={key} checked={settingsWithDefaults[key as keyof typeof settingsWithDefaults]} className="toggle toggle-primary" />
            </label>
          </div>
        ))}
      </form>
    </div>
  );
};

export default MyMapsSettings;

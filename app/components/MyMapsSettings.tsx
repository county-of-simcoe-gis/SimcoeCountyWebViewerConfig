import React, { useState } from "react";
import { MyMapSettingsType } from "../interfaces/MyMapSettingsType";

const MyMapsSettings: React.FC = () => {
  const [settings, setSettings] = useState<MyMapSettingsType>({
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
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setSettings((prev) => ({ ...prev, [name]: checked }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-bold mb-4">My Maps Settings</h2>
      <form>
        {Object.keys(settings).map((key) => (
          <div className="form-control mb-4" key={key}>
            <label className="label cursor-pointer">
              <span className="label-text">{key.replace(/_/g, " ")}</span>
              <input type="checkbox" name={key} checked={settings[key as keyof MyMapSettingsType]} onChange={handleChange} className="toggle toggle-primary" />
            </label>
          </div>
        ))}
      </form>
    </div>
  );
};

export default MyMapsSettings;

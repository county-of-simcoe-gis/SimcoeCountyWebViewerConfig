import React, { useState } from "react";
import { ReportSettingsType } from "../interfaces/ReportSettingsType";

const ReportsSettings: React.FC = () => {
  // Initialize state for report settings
  const [settings, setSettings] = useState<ReportSettingsType>({ hideReports: false });

  // Handle change in checkbox
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({ ...settings, hideReports: e.target.checked });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Report Settings</h2>
      <div className="form-control">
        <label className="label cursor-pointer">
          <span className="label-text">Hide Reports</span>
          <input type="checkbox" className="toggle toggle-primary" checked={settings.hideReports} onChange={handleChange} />
        </label>
      </div>
    </div>
  );
};

export default ReportsSettings;

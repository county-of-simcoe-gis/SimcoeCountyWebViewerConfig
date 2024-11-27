import React, { useState } from "react";
import { ReportSettingsType } from "../interfaces/ReportSettingsType";
interface ReportsSettingsProps {
  settings: ReportSettingsType;
}
const ReportsSettings: React.FC<ReportsSettingsProps> = ({ settings }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Report Settings</h2>
      <div className="form-control">
        <label className="label cursor-pointer">
          <span className="label-text">Hide Reports</span>
          <input type="checkbox" className="toggle toggle-primary" checked={settings?.hideReports} />
        </label>
      </div>
    </div>
  );
};

export default ReportsSettings;

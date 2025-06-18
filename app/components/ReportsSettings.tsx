import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import RevertButton from "./RevertButton";
import Tooltip from "./Tooltip";

const ReportsSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();

  // Initialize hideReports to false without triggering a change
  React.useEffect(() => {
    if (!settings?.Reports || settings.Reports.hideReports !== undefined) return;

    const updatedSettings = {
      ...settings,
      Reports: {
        ...settings.Reports,
        hideReports: false,
      },
    } as SettingsType;

    const updatedDefaultSettings = {
      ...settings,
      Reports: {
        ...settings.Reports,
        hideReports: false,
      },
    } as SettingsType;

    handleChange(updatedSettings, updatedDefaultSettings);
  }, [settings?.Reports, handleChange]);

  const handleReportSettingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    const updatedSettings = {
      ...settings!,
      Reports: {
        ...settings?.Reports,
        [name]: checked,
      },
    } as SettingsType;
    handleChange(updatedSettings);
  };

  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-sm">
      <div className="form-control">
        <label className="label cursor-pointer justify-start gap-2">
          <span className="label-text flex items-center gap-2">
            Hide Reports
            <RevertButton field="Reports.hideReports" />
          </span>
          <Tooltip text="This will hide the Reports Tab in the Sidebar" testId="tooltip" />
          <input 
            type="checkbox" 
            name="hideReports" 
            className="toggle toggle-primary ml-auto" 
            checked={settings?.Reports?.hideReports ?? false} 
            onChange={handleReportSettingChange} 
          />
        </label>
      </div>
    </div>
  );
};

export default ReportsSettings;

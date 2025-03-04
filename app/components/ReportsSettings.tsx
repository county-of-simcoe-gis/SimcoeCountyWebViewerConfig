import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import RevertButton from "./RevertButton";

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
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="form-control">
        <label className="label cursor-pointer justify-start gap-2">
          <span className="label-text flex items-center gap-2">
            Hide Reports
            <RevertButton field="Reports.hideReports" />
          </span>
          <div className="tooltip" data-testid="tooltip" data-tip="This will hide the Reports Tab in the Sidebar">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
          <input type="checkbox" name="hideReports" className="toggle toggle-primary ml-auto" checked={settings?.Reports?.hideReports ?? false} onChange={handleReportSettingChange} />
        </label>
      </div>
    </div>
  );
};

export default ReportsSettings;

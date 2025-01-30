import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { ThemeType } from "@/interfaces/ThemeType";

const ThemeSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();

  // prettier-ignore
  const handleThemeChange = (index: number, field: keyof ThemeType, value: any) => {// eslint-disable-line @typescript-eslint/no-explicit-any

    const newThemeComponents = [...(settings?.Themes.sidebarThemeComponents || [])];
    newThemeComponents[index] = { ...newThemeComponents[index], [field]: value };

    const updatedSettings = {
      ...settings!,
      Themes: {
        ...settings!.Themes,
        sidebarThemeComponents: newThemeComponents,
      },
    };

    handleChange(updatedSettings);
  };

  const handleHideThemesChange = (value: boolean) => {
    const updatedSettings = {
      ...settings!,
      Themes: {
        ...settings!.Themes,
        hideThemes: value,
      },
    };

    handleChange(updatedSettings);
  };

  const handleDefaultThemeChange = (value: string) => {
    const updatedSettings = {
      ...settings!,
      Themes: {
        ...settings!.Themes,
        default_theme: value,
      },
    };

    handleChange(updatedSettings);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Themes</h2>
      <div className="mb-4">
        <label className="flex items-center">
          <input type="checkbox" className="checkbox" checked={settings?.Themes.hideThemes || false} onChange={(e) => handleHideThemesChange(e.target.checked)} />
          <span className="ml-2">Hide Themes</span>
        </label>
      </div>
      <div className="mb-4">
        <label className="block mb-2">Default Theme</label>
        <input
          type="text"
          className="input input-bordered w-full"
          value={settings?.Themes.default_theme || ""}
          onChange={(e) => handleDefaultThemeChange(e.target.value)}
          placeholder="Default Theme"
        />
      </div>
      <ul className="space-y-4">
        {settings?.Themes.sidebarThemeComponents?.map((item, index) => (
          <li key={item.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={item.name || ""} onChange={(e) => handleThemeChange(index, "name", e.target.value)} placeholder="Name" />
            <label className="flex items-center">
              <input type="checkbox" className="checkbox" checked={item.enabled} onChange={(e) => handleThemeChange(index, "enabled", e.target.checked)} />
              <span className="ml-2">Enabled</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ThemeSettings;

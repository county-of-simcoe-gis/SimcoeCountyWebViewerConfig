import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
const SearchSettings: React.FC = () => {
  const { settings, searchCategories, handleChange } = useSettingsStore();

  // prettier-ignore
  const handleLocalChange = (field: string, value: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const updatedSettings: SettingsType = {
      ...settings!,
      Search: {
        ...settings!.Search,
        municipality: settings!.Search.municipality || '',  // Provide empty string as fallback
        [field]: value,
      },
      General: settings!.General,
      Layers: settings!.Layers,
      Tools: settings!.Tools,
      MyMaps: settings!.MyMaps,
      Themes: settings!.Themes,
      Reports: settings!.Reports,
      Basemaps: settings!.Basemaps,
      Security: settings!.Security,
    };
    handleChange(updatedSettings);
  };

  const handleSearchTypeChange = (value: string, label: string) => {
    const updatedSettings = {
      ...settings!,
      Search: {
        ...settings?.Search,
        defaultSearchType: {
          label,
          value,
        },
      },
    } as SettingsType;
    handleChange(updatedSettings);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Placeholder Text</span>
        </label>
        <input type="text" value={settings?.Search.placeHolder} onChange={(e) => handleLocalChange("placeHolder", e.target.value)} className="input" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Hide Types</span>
        </label>
        <input type="checkbox" checked={settings?.Search.hideTypes} onChange={(e) => handleLocalChange("hideTypes", e.target.checked)} className="checkbox" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Search Type</span>
        </label>
        <select
          name="defaultSearchType"
          value={settings?.Search.defaultSearchType?.value ?? ""}
          onChange={(e) => {
            const selectedValue = e.target.value;
            const selectedLabel = e.target.options[e.target.selectedIndex].text;
            handleSearchTypeChange(selectedValue, selectedLabel);
          }}
          className="select"
        >
          {searchCategories?.map((searchCategory) => (
            <option key={searchCategory} value={searchCategory}>
              {searchCategory}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default SearchSettings;

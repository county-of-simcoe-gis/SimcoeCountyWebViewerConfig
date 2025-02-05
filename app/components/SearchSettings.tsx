import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

const SearchSettings: React.FC = () => {
  const { settings, searchCategories, handleChange } = useSettingsStore();

  const handleSearchTypeChange = React.useCallback(
    (value: string, label: string) => {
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
    },
    [settings, handleChange]
  );

  React.useEffect(() => {
    if (!settings?.Search.defaultSearchType?.value) {
      handleSearchTypeChange("All", "All");
    }
  }, [settings?.Search.defaultSearchType, handleSearchTypeChange]);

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

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="form-control mb-5">
        <label className="label" htmlFor="placeholderText">
          <span className="label-text">Placeholder Text</span>
        </label>
        <input id="placeholderText" className="input input-bordered" type="text" value={settings?.Search.placeHolder} onChange={(e) => handleLocalChange("placeHolder", e.target.value)} />
      </div>
      <div className="form-control mb-5 max-w-[200px]">
        <label className="cursor-pointer label" htmlFor="hideTypesFilter">
          <span className="label-text">Hide Types Filter</span>
          <input id="hideTypesFilter" className="checkbox" type="checkbox" checked={settings?.Search.hideTypes} onChange={(e) => handleLocalChange("hideTypes", e.target.checked)} />
        </label>
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="defaultSearchType">
          <span className="label-text">Default Search Type</span>
        </label>
        <select
          id="defaultSearchType"
          className="select select-bordered w-full"
          name="defaultSearchType"
          value={settings?.Search.defaultSearchType?.value ?? ""}
          onChange={(e) => {
            const selectedValue = e.target.value;
            const selectedLabel = e.target.options[e.target.selectedIndex].text;
            handleSearchTypeChange(selectedValue, selectedLabel);
          }}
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

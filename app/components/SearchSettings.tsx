import React, { useState } from "react";
import { SearchSettingsType } from "@/interfaces/SearchSettingsType";
interface SearchSettingsProps {
  settings: SearchSettingsType;
  searchCategories: string[] | [];
}
const SearchSettings: React.FC<SearchSettingsProps> = ({ settings, searchCategories }) => {
  const [searchSettings, setSearchSettings] = useState({
    placeHolder: "",
    hideTypes: false,
    defaultSearchType: { label: "Type 1", value: "type1" },
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      {" "}
      <div className="form-control">
        <label className="label">
          <span className="label-text">Placeholder Text</span>
        </label>
        <input type="text" value={settings?.placeHolder} onChange={(e) => setSearchSettings((prev) => ({ ...prev, placeHolder: e.target.value }))} className="input" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Hide Types</span>
        </label>
        <input type="checkbox" checked={settings?.hideTypes} onChange={(e) => setSearchSettings((prev) => ({ ...prev, hideTypes: e.target.checked }))} className="checkbox" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Search Type</span>
        </label>
        <select
          name="defaultSearchType"
          value={settings?.defaultSearchType.value}
          onChange={(e) => {
            const selectedValue = e.target.value;
            const selectedLabel = e.target.options[e.target.selectedIndex].text;
            setSearchSettings((prev) => ({
              ...prev,
              defaultSearchType: { label: selectedLabel, value: selectedValue },
            }));
          }}
          className="select"
        >
          {searchCategories?.map((searchCategory) => {
            return (
              <option key={searchCategory} value={searchCategory}>
                {searchCategory}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
};

export default SearchSettings;

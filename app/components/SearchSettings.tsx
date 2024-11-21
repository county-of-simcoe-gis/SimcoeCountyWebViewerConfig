import React, { useState } from "react";

const SearchSettings: React.FC = () => {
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
        <input type="text" value={searchSettings.placeHolder} onChange={(e) => setSearchSettings((prev) => ({ ...prev, placeHolder: e.target.value }))} className="input" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Hide Types</span>
        </label>
        <input type="checkbox" checked={searchSettings.hideTypes} onChange={(e) => setSearchSettings((prev) => ({ ...prev, hideTypes: e.target.checked }))} className="checkbox" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Search Type</span>
        </label>
        <select
          name="defaultSearchType"
          value={searchSettings.defaultSearchType.value}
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
          <option value="type1">Type 1</option>
          <option value="type2">Type 2</option>
          <option value="type3">Type 3</option>
        </select>
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Edit Placeholder</span>
        </label>
        <input type="text" value={searchSettings.placeHolder} onChange={(e) => setSearchSettings((prev) => ({ ...prev, placeHolder: e.target.value }))} className="input" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Edit Hide Types</span>
        </label>
        <input type="checkbox" checked={searchSettings.hideTypes} onChange={(e) => setSearchSettings((prev) => ({ ...prev, hideTypes: e.target.checked }))} className="checkbox" />
      </div>
      <div className="form-control">
        <label className="label">
          <span className="label-text">Edit Default Search Type</span>
        </label>
        <select
          name="defaultSearchType"
          value={searchSettings.defaultSearchType.value}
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
          <option value="type1">Type 1</option>
          <option value="type2">Type 2</option>
          <option value="type3">Type 3</option>
        </select>
      </div>
    </div>
  );
};

export default SearchSettings;

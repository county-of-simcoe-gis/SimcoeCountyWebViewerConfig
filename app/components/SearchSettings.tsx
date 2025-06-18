import React, { useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import { useGlobalStore } from "@/stores/globalStore";
import { useSession } from "next-auth/react";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";
import RevertButton from "./RevertButton";
import Tooltip from "./Tooltip";

const SearchSettings: React.FC = () => {
  const { settings, searchCategories, handleChange } = useSettingsStore();
  const { municipalities, fetchMunicipalities } = useGlobalStore();
  const { data: session } = useSession();
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (municipalities.length === 0) {
      fetchMunicipalities();
    } else {
      if (!settings?.Search.municipality && session?.user?.locations?.length) {
        const userLocation = session.user.locations[0];
        const matchingMunicipality = municipalities.find((muni) => muni.name === userLocation);

        if (matchingMunicipality) {
          handleChange({
            ...settings!,
            Search: {
              ...settings?.Search,
              municipality: matchingMunicipality.name,
            },
          });
        }
      }
    }
  }, [fetchMunicipalities, municipalities.length]);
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

  const handleLocalChange = (field: string, value: string | boolean) => {
    if (!settings) return;

    const updatedSettings = {
      ...settings,
      Search: {
        ...settings.Search,
        [field]: value,
      },
    };

    // Always validate to show errors, but don't prevent updates
    const validationResult = searchSettingsSchema.safeParse(updatedSettings.Search);
    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        errors[field] = issue.message;
      });
      setValidationErrors(errors);
    } else {
      setValidationErrors({});
    }

    handleChange(updatedSettings);
  };

  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-sm border border-border">
      <div className="form-control mb-5">
        <label className="label cursor-pointer justify-start gap-2" htmlFor="hideSearch">
          <span className="label-text flex items-center gap-2">
            Hide Search
            <RevertButton field="Search.hideSearch" />
          </span>
          <Tooltip text="When enabled, the Search functionality will be hidden from the map" />
          <input
            id="hideSearch"
            className="toggle toggle-primary ml-auto"
            type="checkbox"
            checked={settings?.Search.hideSearch || false}
            onChange={(e) => handleLocalChange("hideSearch", e.target.checked)}
          />
        </label>
        {validationErrors.hideSearch && <span className="text-error text-sm mt-1">{validationErrors.hideSearch}</span>}
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="municipality-select">
          <span className="label-text flex items-center gap-2">
            Municipality
            <RevertButton field="Search.municipality" />
            <Tooltip text="Select the municipality for address and property searches" />
          </span>
        </label>
        <select
          id="municipality-select"
          className={`select select-bordered w-full ${validationErrors.municipality ? "select-error" : ""}`}
          value={settings?.Search.municipality}
          onChange={(e) => handleLocalChange("municipality", e.target.value)}
          title="Select a municipality"
        >
          <option value="">Select a municipality</option>
          {municipalities.map((muni) => (
            <option key={muni.name} value={muni.name}>
              {muni.name}
            </option>
          ))}
        </select>
        {validationErrors.municipality && <span className="text-error text-sm mt-1">{validationErrors.municipality}</span>}
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="placeholderText">
          <span className="label-text flex items-center gap-2">
            Placeholder Text
            <RevertButton field="Search.placeHolder" />
            <Tooltip text="The text that appears in the search box when it's empty" />
          </span>
        </label>
        <input id="placeholderText" className="input input-bordered" type="text" value={settings?.Search.placeHolder} onChange={(e) => handleLocalChange("placeHolder", e.target.value)} />
        {validationErrors.placeHolder && <span className="text-error text-sm mt-1">{validationErrors.placeHolder}</span>}
      </div>
      <div className="form-control mb-5 max-w-[200px]">
        <label className="cursor-pointer label" htmlFor="hideTypesFilter">
          <span className="label-text flex items-center gap-2">
            Hide Types Filter
            <RevertButton field="Search.hideTypes" />
            <Tooltip text="When enabled, the search type dropdown selector will be hidden" />
          </span>
          <input id="hideTypesFilter" className="checkbox" type="checkbox" checked={settings?.Search.hideTypes} onChange={(e) => handleLocalChange("hideTypes", e.target.checked)} />
        </label>
        {validationErrors.hideTypes && <span className="text-error text-sm mt-1">{validationErrors.hideTypes}</span>}
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="defaultSearchType">
          <span className="label-text flex items-center gap-2">
            Default Search Type
            <RevertButton field="Search.defaultSearchType" />
            <Tooltip text="The search category that will be selected by default when the application loads" />
          </span>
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
        {validationErrors.defaultSearchType && <span className="text-error text-sm mt-1">{validationErrors.defaultSearchType}</span>}
      </div>
    </div>
  );
};

export default SearchSettings;

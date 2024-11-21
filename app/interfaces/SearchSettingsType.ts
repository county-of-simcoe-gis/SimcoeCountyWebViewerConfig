interface SearchSettings {
  placeHolder: string;
  hideTypes: boolean;
  defaultSearchType: {
    label: string;
    value: string;
  };
}

export type SearchSettingsType = SearchSettings;

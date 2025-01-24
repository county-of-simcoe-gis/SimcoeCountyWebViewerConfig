interface SearchSettings {
  hideSearch?: boolean;
  placeHolder?: string;
  hideTypes?: boolean;
  municipality: string;
  defaultSearchType?: {
    label: string;
    value: string;
  };
}

export type SearchSettingsType = SearchSettings;

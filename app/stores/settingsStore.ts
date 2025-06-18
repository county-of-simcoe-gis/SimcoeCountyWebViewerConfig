import { create } from "zustand";
import { MapConfigType } from "@/interfaces/MapConfig";
import axiosInstance from "@/lib/axiosInstance";
import { tbl_map_settings_json } from "@prisma/client";
import { SettingsType } from "@/interfaces/SettingsType";
import { JSONToSettings, SettingsToJSON } from "@/lib/JSONTranslation";

interface SettingsStore {
  // State
  searchCategories: string[] | [];
  defaultTemplate: SettingsType | null;
  mapConfig: MapConfigType | null;
  versions: tbl_map_settings_json[];
  selectedVersion: tbl_map_settings_json | null;
  settings: SettingsType | null;
  defaultSettings: SettingsType | null;
  unalteredVersion: tbl_map_settings_json | null;
  hasChanges: () => boolean;
  changedFields: Set<string>;
  changedTabs: Set<string>;
  // Actions
  setSearchCategories: (categories: string[] | []) => void;
  setDefaultTemplate: (config: SettingsType | null) => void;
  setMapConfig: (config: MapConfigType | null) => void;
  setVersions: (versions: tbl_map_settings_json[]) => void;
  setSelectedVersion: (version: tbl_map_settings_json | null) => void;
  setSettings: (settings: SettingsType | null) => void;
  setUnalteredVersion: (version: tbl_map_settings_json | null) => void;
  // Async Actions
  fetchSearchCategories: () => Promise<void>;
  fetchDefaultTemplate: () => Promise<void>;
  fetchMapConfig: (id: string) => Promise<void>;
  refreshVersions: () => Promise<void>;
  deleteMap: () => Promise<boolean>;
  selectVersion: (version: tbl_map_settings_json) => Promise<void>;
  updateVersion: (updatedJson: string) => void;
  saveVersion: () => Promise<boolean>;
  publishVersion: (versionId: string) => Promise<void>;
  unpublishVersion: (versionId: string) => Promise<void>;

  // New utility functions
  JSONToObject: (jsonString: string) => SettingsType | null;
  ObjectToJSON: (newSettings: SettingsType) => object;

  handleChange: (newSettings: SettingsType, newDefaultSettings?: SettingsType) => void;

  updateSelectedVersion: (json: string) => void;

  // NEW: Validate the map name
  validateMapName: (newName: string) => Promise<{ isValid: boolean; error?: string }>;

  revertField: (field: string, tab: string) => void;

  isFieldChanged: (fieldPath: string) => boolean;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Initial state
  searchCategories: [],
  defaultTemplate: null,
  mapConfig: null,
  versions: [],
  selectedVersion: null,
  settings: null,
  defaultSettings: null,
  unalteredVersion: null,
  changedFields: new Set<string>(),
  changedTabs: new Set<string>(),
  // Basic setters
  setSearchCategories: (categories) => set({ searchCategories: categories }),
  setDefaultTemplate: (config) => set({ defaultTemplate: config }),
  setMapConfig: (config) => set({ mapConfig: config }),
  setVersions: (versions) => set({ versions }),
  setSelectedVersion: (version) => set({ selectedVersion: version }),
  setSettings: (settings) => set({ settings: settings }),
  setUnalteredVersion: (version) => set({ unalteredVersion: version }),
  fetchSearchCategories: async () => {
    const searchTypeApi = `https://giswebdev.simcoe.ca/api/public/search/types`;
    try {
      const response = await axiosInstance.get(searchTypeApi);
      set({ searchCategories: ["All", ...response.data] });
    } catch (error: unknown) {
      // Don't log 401 errors as they are expected when not authenticated
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status !== 401) {
        console.error("Error fetching search categories:", error);
      }
    }
  },
  fetchDefaultTemplate: async () => {
    try {
      const id = process.env.TEMPLATE_ID || null;
      if (!id) return;
      const response = await axiosInstance.get(`/map/${id}`);
      set({ defaultTemplate: response.data });
    } catch (error: unknown) {
      // Don't log 401 errors as they are expected when not authenticated
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status !== 401) {
        console.error("Error fetching map config:", error);
      }
    }
  },

  // Async actions
  fetchMapConfig: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/map/${id}`);
      const currentMapConfig = response.data;
      set({ mapConfig: currentMapConfig });
      const versionResponse = await axiosInstance.get(`/map/${currentMapConfig.id}/json`);
      set({ versions: versionResponse.data });

      // Select version by priority: active version > latest version > first version
      let selectedVersion = null;
      if (versionResponse.data.length > 0) {
        // First try to find an active version
        selectedVersion = versionResponse.data.find((v: tbl_map_settings_json) => v.active);
        
        // If no active version, select the latest version (highest version number)
        if (!selectedVersion) {
          selectedVersion = versionResponse.data.reduce((latest: tbl_map_settings_json, current: tbl_map_settings_json) => 
            current.version > latest.version ? current : latest
          );
        }
      }

      if (selectedVersion) {
        set({
          selectedVersion: { ...selectedVersion, json: JSON.parse(selectedVersion.json) },
          unalteredVersion: { ...selectedVersion, json: JSON.parse(selectedVersion.json) },
          settings: get().JSONToObject(JSON.parse(selectedVersion.json)),
        });
      }
    } catch (error: unknown) {
      // Don't log 401 errors as they are expected when not authenticated
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status !== 401) {
        console.error("Error fetching map config:", error);
      }
    }
  },

  refreshVersions: async () => {
    const { mapConfig } = get();
    if (!mapConfig?.id) return;

    try {
      const response = await axiosInstance.get(`/map/${mapConfig.id}/json`);
      set({ versions: response.data });
    } catch (error) {
      console.error("Error refreshing versions:", error);
    }
  },

  deleteMap: async () => {
    const { mapConfig } = get();
    if (!mapConfig) return false;

    const isConfirmed = window.confirm(`Are you sure you want to delete "${mapConfig.map_name}"? This action cannot be undone.`);

    if (!isConfirmed) return false;

    try {
      const response = await axiosInstance.delete(`/map/${mapConfig.id}`);
      return response.status === 200;
    } catch (error) {
      console.error("Error deleting map:", error);
      return false;
    }
  },

  selectVersion: async (version: tbl_map_settings_json) => {
    try {
      const parsedJson = JSON.parse(version.json);
      set({
        selectedVersion: { ...version, json: parsedJson },
        settings: get().JSONToObject(parsedJson),
        unalteredVersion: { ...version, json: parsedJson },
      });
    } catch (error) {
      console.error("Error selecting version:", error);
    }
  },

  updateVersion: (updatedJson: string) => {
    const { selectedVersion } = get();
    if (!selectedVersion) return;

    set({
      selectedVersion: {
        ...selectedVersion,
        json: updatedJson,
      },
    });
  },

  saveVersion: async () => {
    const { selectedVersion, mapConfig } = get();
    if (!selectedVersion || !mapConfig) return false;

    try {
      const response = await axiosInstance.post(`/map/${selectedVersion.id}/json`, {
        parent_id: mapConfig.id,
        json: JSON.stringify(selectedVersion.json),
        active: false,
      });

      if (response.status === 201) {
        await get().refreshVersions();

        // Update the unaltered version with the newly saved version
        set(() => ({
          selectedVersion: { ...response.data, json: JSON.parse(response.data.json) },
          unalteredVersion: { ...response.data, json: JSON.parse(response.data.json) },
          changedFields: new Set(), // Clear changed fields
          changedTabs: new Set(), // Clear changed tabs
        }));

        return true;
      }
    } catch (error) {
      console.error("Error saving version:", error);
    }
    return false;
  },

  publishVersion: async (versionId: string) => {
    const { mapConfig } = get();
    if (!mapConfig || !versionId) return;

    try {
      await axiosInstance.put(`/map/${mapConfig.id}/${versionId}`, {});
      await get().refreshVersions(); // Refresh versions after publishing
      
      // Find and set the published version as selected
      const versions = get().versions;
      const publishedVersion = versions.find(v => v.id === versionId);
      if (publishedVersion) {
        set({ selectedVersion: { ...publishedVersion, json: JSON.parse(publishedVersion.json) } });
      }
    } catch (error) {
      console.error("Error publishing version:", error);
    }
  },

  unpublishVersion: async (versionId: string) => {
    const { mapConfig } = get();
    if (!mapConfig || !versionId) return;

    try {
      await axiosInstance.put(`/map/${mapConfig.id}/${versionId}/unpublish`, {});
      await get().refreshVersions(); // Refresh versions after unpublishing
      
      // Find and set the unpublished version as selected
      const versions = get().versions;
      const unpublishedVersion = versions.find(v => v.id === versionId);
      if (unpublishedVersion) {
        set({ selectedVersion: { ...unpublishedVersion, json: JSON.parse(unpublishedVersion.json) } });
      }
    } catch (error) {
      console.error("Error unpublishing version:", error);
    }
  },

  // NEW: Validate that the map name is unique across the database.
  validateMapName: async (newName: string): Promise<{ isValid: boolean; error?: string }> => {
    // Basic validations
    if (!newName || newName.trim() === "") {
      return { isValid: false, error: "Map name cannot be blank." };
    }
    if (/\s/.test(newName)) {
      return { isValid: false, error: "Map name cannot contain spaces." };
    }
    if (!/^[A-Za-z0-9_-]+$/.test(newName)) {
      return { isValid: false, error: "Map name can only contain letters, numbers, underscores, or dashes." };
    }

    // Uniqueness check via API
    try {
      const response = await axiosInstance.get("/map");
      const allMaps: MapConfigType[] = response.data;
      const currentConfig = get().mapConfig;
      const isTaken = allMaps.some((map) => map.map_name.toLowerCase() === newName.toLowerCase() && (!currentConfig || map.id !== currentConfig.id));
      if (isTaken) {
        return { isValid: false, error: "Map name already exists." };
      }
      return { isValid: true };
    } catch (error) {
      console.error("Error validating map name:", error);
      return { isValid: false, error: "Error validating map name." };
    }
  },

  // New utility functions
  JSONToObject: (jsonString: string) => {
    try {
      let parsed: Record<string, unknown>;
      // Check if jsonString is of type string
      if (typeof jsonString !== "string") {
        parsed = jsonString;
      } else {
        parsed = JSON.parse(jsonString);
      }
      return JSONToSettings(parsed) as unknown as SettingsType;
    } catch (error) {
      console.error("Error parsing JSON to SettingsType:", error);
      return null;
    }
  },

  ObjectToJSON: (updatedSettings: SettingsType) => {
    try {
      return SettingsToJSON(updatedSettings as unknown as Record<string, unknown>);
    } catch (error) {
      console.error("Error converting SettingsType to JSON:", error);
      return {};
    }
  },

  handleChange: (newSettings: SettingsType, newDefaultSettings?: SettingsType) => {
    const { selectedVersion, ObjectToJSON, unalteredVersion } = get();
    if (!selectedVersion || !unalteredVersion) return;

    // If newDefaultSettings is provided, update both settings and defaultSettings
    if (newDefaultSettings) {
      set({ defaultSettings: newDefaultSettings });
      // Don't track changes when setting default values
      const newJson = ObjectToJSON(newSettings);
      set({
        settings: newSettings,
        selectedVersion: {
          ...selectedVersion,
          json: JSON.parse(JSON.stringify(newJson)),
        },
      });
      return;
    }

    // Compare with original version to detect changes
    const originalSettings = get().JSONToObject(unalteredVersion.json);
    if (!originalSettings) return;

    // Get current changed fields and tabs
    const { changedFields, changedTabs } = get();
    const updatedChangedFields = new Set(changedFields);
    const updatedChangedTabs = new Set(changedTabs);

    // Check each field for changes or reversion to original
    Object.keys(newSettings).forEach((tab) => {
      let tabHasChanges = false;

      // Handle nested objects (like controls in General settings)
      const checkForChanges = (obj1: Record<string, unknown>, obj2: Record<string, unknown>, prefix = "") => {
        if (!obj1) return;

        Object.keys(obj1).forEach((key) => {
          const fieldPath = prefix ? `${prefix}.${key}` : key;

          // Get values for comparison
          const value1 = obj1[key];
          const value2 = obj2?.[key];

          if (typeof value1 === "object" && value1 !== null) {
            // Special case for drawingOptionsToolsMenuVisibility - only mark the specific option as changed, not parent fields
            if (tab === "MyMaps" && fieldPath === "drawingOptionsToolsMenuVisibility") {
              // Don't mark the parent object as changed
              // Instead, we'll recurse and only mark individual options as changed
              checkForChanges(value1 as Record<string, unknown>, (value2 || {}) as Record<string, unknown>, fieldPath);
              return;
            }

            // Compare objects as JSON strings to detect changes
            const currentValue = JSON.stringify(value1);
            const originalValue = JSON.stringify(value2 ?? null);

            if (currentValue !== originalValue) {
              console.log(`Adding changed field: ${tab}.${fieldPath}`, {
                current: currentValue,
                original: originalValue,
              });
              updatedChangedFields.add(`${tab}.${fieldPath}`);
              tabHasChanges = true;
            } else {
              console.log(`Removing unchanged field: ${tab}.${fieldPath}`);
              updatedChangedFields.delete(`${tab}.${fieldPath}`);
            }

            // Still recurse into object for nested changes
            checkForChanges(value1 as Record<string, unknown>, (value2 || {}) as Record<string, unknown>, fieldPath);
          } else {
            // For MyMaps tab, if the original value is undefined, compare against the default value instead
            let effectiveOriginalValue = value2;

            if (tab === "MyMaps" && value2 === undefined) {
              // Use default values for comparison if original is undefined
              if (key === "hideMyMaps" || key === "mailingLabelUsePartnerData") {
                effectiveOriginalValue = false;
              }
            }

            const currentValue = JSON.stringify(value1);
            const originalValue = JSON.stringify(effectiveOriginalValue);

            if (currentValue !== originalValue) {
              console.log(`Adding primitive changed field: ${tab}.${fieldPath}`, {
                current: currentValue,
                original: originalValue,
                effectiveOriginal: effectiveOriginalValue,
              });
              updatedChangedFields.add(`${tab}.${fieldPath}`);
              tabHasChanges = true;
            } else {
              console.log(`Removing unchanged primitive field: ${tab}.${fieldPath}`);
              updatedChangedFields.delete(`${tab}.${fieldPath}`);
            }
          }
        });
      };

      // Compare the entire tab section
      checkForChanges(newSettings[tab as keyof typeof newSettings] as Record<string, unknown>, originalSettings[tab as keyof typeof originalSettings] as Record<string, unknown>);

      // Update tab status
      if (tabHasChanges) {
        updatedChangedTabs.add(tab);
      } else {
        updatedChangedTabs.delete(tab);
      }
    });

    const newJson = ObjectToJSON(newSettings);
    set({
      settings: newSettings,
      selectedVersion: {
        ...selectedVersion,
        json: JSON.parse(JSON.stringify(newJson)),
      },
      changedFields: updatedChangedFields,
      changedTabs: updatedChangedTabs,
    });
  },

  updateSelectedVersion: (json: string) => {
    const { selectedVersion, JSONToObject } = get();
    if (!selectedVersion) return;

    const parsedSettings = JSONToObject(json);
    if (!parsedSettings) return;

    set({
      settings: parsedSettings,
    });
  },

  hasChanges: () => {
    const { selectedVersion, unalteredVersion } = get();
    if (!selectedVersion || !unalteredVersion) return false;
    return JSON.stringify(selectedVersion.json) !== JSON.stringify(unalteredVersion.json);
  },

  revertField: (field: string, tab: string) => {
    const { settings, unalteredVersion, changedFields, changedTabs, ObjectToJSON } = get();
    if (!settings || !unalteredVersion) return;

    const originalSettings = get().JSONToObject(unalteredVersion.json);
    if (!originalSettings) return;

    // Create updated settings
    const updatedSettings = { ...settings };

    // Handle nested objects (like defaultSearchType)
    const fieldParts = field.split(".");
    let currentOriginal = originalSettings[tab as keyof typeof originalSettings];
    let currentNew = updatedSettings[tab as keyof typeof updatedSettings];

    // For nested fields, traverse to the parent object
    for (let i = 0; i < fieldParts.length - 1; i++) {
      const key = fieldParts[i] as keyof typeof currentOriginal;
      currentOriginal = currentOriginal[key] as Record<string, unknown>;
      currentNew = currentNew[key] as Record<string, unknown>;
    }

    // Set the final value
    const lastPart = fieldParts[fieldParts.length - 1] as keyof typeof currentOriginal;
    (currentNew as Record<string, unknown>)[lastPart] = (currentOriginal as Record<string, unknown>)[lastPart];

    // Remove the field from changedFields
    const updatedChangedFields = new Set(Array.from(changedFields).filter((f) => !f.startsWith(`${tab}.${field}`)));

    // Check if the tab still has any changed fields
    const tabStillHasChanges = Array.from(updatedChangedFields).some((f) => f.startsWith(`${tab}.`));
    const updatedChangedTabs = new Set(changedTabs);
    if (!tabStillHasChanges) {
      updatedChangedTabs.delete(tab);
    }

    // Convert the updated settings back to JSON
    const newJson = ObjectToJSON(updatedSettings);

    set({
      settings: updatedSettings,
      selectedVersion: {
        ...get().selectedVersion!,
        json: JSON.parse(JSON.stringify(newJson)),
      },
      changedFields: updatedChangedFields,
      changedTabs: updatedChangedTabs,
    });
  },

  isFieldChanged: (fieldPath: string) => {
    const { changedFields } = get();
    console.log(`Checking if field is changed: ${fieldPath}`, {
      isChanged: changedFields.has(fieldPath),
      changedFields: Array.from(changedFields),
    });
    return changedFields.has(fieldPath);
  },
}));

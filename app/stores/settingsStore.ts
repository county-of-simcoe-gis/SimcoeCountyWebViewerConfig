import { create } from "zustand";
import { MapConfigType } from "@/interfaces/MapConfig";
import { MapConfigJsonType } from "@/interfaces/MapConfigJson";
import axiosInstance from "@/lib/axiosInstance";

interface SettingsStore {
  // State
  mapConfig: MapConfigType | null;
  versions: MapConfigJsonType[];
  selectedVersion: MapConfigJsonType | null;

  // Actions
  setMapConfig: (config: MapConfigType | null) => void;
  setVersions: (versions: MapConfigJsonType[]) => void;
  setSelectedVersion: (version: MapConfigJsonType | null) => void;

  // Async Actions
  fetchMapConfig: (id: string) => Promise<void>;
  fetchVersions: () => Promise<void>;
  refreshVersions: () => Promise<void>;
  saveDraft: () => Promise<void>;
  deleteMap: () => Promise<boolean>;
  selectVersion: (version: MapConfigJsonType) => Promise<void>;
  updateVersion: (updatedJson: string) => void;
  saveVersion: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Initial state
  mapConfig: null,
  versions: [],
  selectedVersion: null,

  // Basic setters
  setMapConfig: (config) => set({ mapConfig: config }),
  setVersions: (versions) => set({ versions }),
  setSelectedVersion: (version) => set({ selectedVersion: version }),

  // Async actions
  fetchMapConfig: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/map/${id}`);
      set({ mapConfig: response.data });
    } catch (error) {
      console.error("Error fetching map config:", error);
    }
  },

  fetchVersions: async () => {
    const { mapConfig } = get();
    if (!mapConfig?.id) return;

    try {
      const response = await axiosInstance.get(`/map/${mapConfig.id}/json`);
      set({ versions: response.data });

      // Select active version by default
      const activeVersion = response.data.find((v: MapConfigJsonType) => v.active);
      if (activeVersion) {
        set({ selectedVersion: { ...activeVersion, json: JSON.parse(activeVersion.json) } });
      }
    } catch (error) {
      console.error("Error fetching versions:", error);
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

  saveDraft: async () => {
    const { mapConfig } = get();
    if (!mapConfig) return;

    try {
      const draftData = {
        ...mapConfig,
        published: false,
        version: mapConfig.version + 1,
        version_id: crypto.randomUUID(),
      };

      const response = await axiosInstance.post("/map", draftData);
      if (response.status === 201) {
        set({ mapConfig: response.data });
      }
    } catch (error) {
      console.error("Error saving draft:", error);
    }
  },

  deleteMap: async () => {
    const { mapConfig } = get();
    if (!mapConfig) return false;

    const isConfirmed = window.confirm(`Are you sure you want to delete "${mapConfig.name}"? This action cannot be undone.`);

    if (!isConfirmed) return false;

    try {
      const response = await axiosInstance.delete(`/map/${mapConfig.id}`);
      return response.status === 200;
    } catch (error) {
      console.error("Error deleting map:", error);
      return false;
    }
  },

  selectVersion: async (version: MapConfigJsonType) => {
    const { mapConfig } = get();
    try {
      if (version.active && !get().selectedVersion?.active) {
        await axiosInstance.put(`/map/${mapConfig?.id}/json`, {
          id: version.id,
          active: true,
        });
        await get().refreshVersions();
      }
      set({ selectedVersion: { ...version, json: JSON.parse(version.json) } });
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
    if (!selectedVersion || !mapConfig) return;

    try {
      const response = await axiosInstance.post(`/map/${mapConfig.id}/json`, {
        parent_id: mapConfig.id,
        json: selectedVersion.json,
        active: false,
      });

      await get().refreshVersions();
      set({ selectedVersion: response.data });
    } catch (error) {
      console.error("Error saving version:", error);
    }
  },
}));

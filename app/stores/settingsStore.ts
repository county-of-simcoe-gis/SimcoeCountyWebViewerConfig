import { create } from "zustand";
import { MapConfigType } from "@/interfaces/MapConfig";
import axiosInstance from "@/lib/axiosInstance";
import { tbl_map_settings_json } from "@prisma/client";
import { SettingsType } from "@/interfaces/SettingsType";

interface SettingsStore {
  // State
  searchCategories: string[] | [];
  defaultTemplate: SettingsType | null;
  mapConfig: MapConfigType | null;
  versions: tbl_map_settings_json[];
  selectedVersion: tbl_map_settings_json | null;
  selectedSettings: SettingsType | null;
  // Actions
  setSearchCategories: (categories: string[] | []) => void;
  setDefaultTemplate: (config: SettingsType | null) => void;
  setMapConfig: (config: MapConfigType | null) => void;
  setVersions: (versions: tbl_map_settings_json[]) => void;
  setSelectedVersion: (version: tbl_map_settings_json | null) => void;
  setSelectedSettings: (settings: SettingsType | null) => void;
  // Async Actions
  fetchSearchCategories: () => Promise<void>;
  fetchDefaultTemplate: () => Promise<void>;
  fetchMapConfig: (id: string) => Promise<void>;
  fetchVersions: () => Promise<void>;
  refreshVersions: () => Promise<void>;
  deleteMap: () => Promise<boolean>;
  selectVersion: (version: tbl_map_settings_json) => Promise<void>;
  updateVersion: (updatedJson: string) => void;
  saveVersion: () => Promise<void>;
  publishVersion: (versionId: string) => Promise<void>;

  // New utility functions
  JSONToObject: (jsonString: string) => SettingsType | null;
  ObjectToJSON: (settings: SettingsType) => object;

  handleChange: (newSettings: SettingsType) => void;

  updateSelectedVersion: (json: string) => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Initial state
  searchCategories: [],
  defaultTemplate: null,
  mapConfig: null,
  versions: [],
  selectedVersion: null,
  selectedSettings: null,

  // Basic setters
  setSearchCategories: (categories) => set({ searchCategories: categories }),
  setDefaultTemplate: (config) => set({ defaultTemplate: config }),
  setMapConfig: (config) => set({ mapConfig: config }),
  setVersions: (versions) => set({ versions }),
  setSelectedVersion: (version) => set({ selectedVersion: version }),
  setSelectedSettings: (settings) => set({ selectedSettings: settings }),
  fetchSearchCategories: async () => {
    const searchTypeApi = `https://opengis.simcoe.ca/api_v2/public/search/types`;
    try {
      const response = await axiosInstance.get(searchTypeApi);
      set({ searchCategories: ["", ...response.data] }); // Set the retrieved categories
    } catch (error) {
      console.error("Error fetching search categories:", error);
    }
  },
  fetchDefaultTemplate: async () => {
    try {
      const id = process.env.TEMPLATE_ID || null;
      if (!id) return;
      const response = await axiosInstance.get(`/map/${id}`);
      set({ defaultTemplate: response.data });
    } catch (error) {
      console.error("Error fetching map config:", error);
    }
  },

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
      const activeVersion = response.data.find((v: tbl_map_settings_json) => v.active);
      if (activeVersion) {
        set({ selectedVersion: { ...activeVersion, json: JSON.parse(activeVersion.json) }, selectedSettings: get().JSONToObject(JSON.parse(activeVersion.json)) });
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
      set({ selectedVersion: { ...version, json: JSON.parse(version.json) }, selectedSettings: get().JSONToObject(JSON.parse(version.json)) });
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
        json: JSON.stringify(selectedVersion.json),
        active: false,
      });

      await get().refreshVersions();
      set({ selectedVersion: response.data });
    } catch (error) {
      console.error("Error saving version:", error);
    }
  },

  publishVersion: async () => {
    const { mapConfig, selectedVersion } = get();
    if (!mapConfig || !selectedVersion) return;

    try {
      const response = await axiosInstance.put(`/map/${mapConfig.id}/${selectedVersion.id}`, { selectedVersion });
      await get().refreshVersions(); // Refresh versions after publishing
      set({ selectedVersion: response.data });
    } catch (error) {
      console.error("Error publishing version:", error);
    }
  },

  // New utility functions
  JSONToObject: (jsonString: string) => {
    try {
      let parsed: any = {};
      // Check if jsonString is of type string
      if (typeof jsonString !== "string") {
        parsed = jsonString; // Parse the JSON string
      } else {
        parsed = JSON.parse(jsonString) as any; // Parse the JSON string
      }
      return {
        General: {
          name: parsed.name,
          title: parsed.title,
          headerLogoImageName: parsed.headerLogoImageName,
          printLogo: parsed.printLogo,
          municipality: parsed.municipality,
          viewerMode: parsed.viewerMode,
          default_toc_style: parsed.default_toc_style,
          default_group: parsed.default_group,
          default_tool: parsed.default_tool,
          default_theme: parsed.default_theme,
          tocType: parsed.tocType,
          showWhatsNewPopupOnStartup: parsed.showWhatsNewPopupOnStartup,
          disableRightClickMenu: parsed.disableRightClickMenu,
          defaultZoom: parsed.zoom_level || parsed.defaultZoom,
          feedback_contact: parsed.feedback_contact,
          centerCoords: (parsed.centerCoords || parsed.center?.split(","))?.map(Number).filter((n) => !isNaN(n)),
          extent: parsed.extent,
          controls: {
            rotate: parsed.controls?.rotate || false,
            fullScreen: parsed.controls?.fullScreen || true,
            zoomInOut: parsed.controls?.zoomInOut || true,
            currentLocation: parsed.controls?.currentLocation || true,
            zoomExtent: parsed.controls?.zoomExtent || true,
            scale: parsed.controls?.scale || true,
            scaleLine: parsed.controls?.scaleLine || true,
            basemap: parsed.controls?.basemap || true,
            gitHubButton: parsed.controls?.gitHubButton || true,
            scaleSelector: parsed.controls?.scaleSelector || false,
          },
          rightClickMenuVisibility: parsed.rightClickMenuVisibility,
        },
        Layers: {
          hideLayers: parsed.mainSidebarItems?.hideLayers,
          tocType: parsed.mainSidebarItems?.tocType,
          sources: parsed.mainSidebarItems?.sources,
          toc: {
            sources: parsed.mainSidebarItems?.toc?.sources || [],
          },
        },
        Search: {
          placeHolder: parsed.search?.placeHolder || "",
          hideTypes: parsed.search?.hideTypes || false,
          defaultSearchType: {
            label: parsed.search?.defaultSearchType?.label || "",
            value: parsed.search?.defaultSearchType?.value || "",
          },
        },
        Tools: {
          hideTools: parsed.mainSidebarItems?.hideTools,
          default_tool: parsed.mainSidebarItems?.default_tool,
          tools: {
            title: parsed.mainSidebarItems?.tools?.title || "",
          },
          sidebarToolComponents: parsed.sidebarToolComponents || [],
        },
        MyMaps: {
          hideMyMaps: parsed.mainSidebarItems?.hideMyMaps,
          feature_report: parsed.mainSidebarItems?.feature_report,
          buffer: parsed.mainSidebarItems?.buffer,
          measure: parsed.mainSidebarItems?.measure,
          symbolizer: parsed.mainSidebarItems?.symbolizer,
          zoomto: parsed.mainSidebarItems?.zoomto,
          delete: parsed.mainSidebarItems?.delete,
          geometry: parsed.mainSidebarItems?.geometry,
          export: parsed.mainSidebarItems?.export,
          export_kml: parsed.mainSidebarItems?.export_kml,
          export_esrijson: parsed.mainSidebarItems?.export_esrijson,
          export_geojson: parsed.mainSidebarItems?.export_geojson,
          report_problem: parsed.mainSidebarItems?.report_problem,
          identify: parsed.mainSidebarItems?.identify,
        },
        Themes: {
          hideThemes: parsed.mainSidebarItems?.hideThemes,
          default_theme: parsed.mainSidebarItems?.default_theme,
          themes: {
            title: parsed.mainSidebarItems?.themes?.title || "",
          },
          sidebarThemeComponents: parsed.sidebarThemeComponents || [],
        },
        Reports: {
          hideReports: parsed.mainSidebarItems?.hideReports,
        },
        Basemaps: {
          imageryServices: parsed.baseMapServices?.imageryServices || [],
        },
        Security: {
          is_secured: parsed.security?.is_secured || false,
          allowed_roles: parsed.security?.allowed_roles || "",
          editor_roles: parsed.security?.editor_roles || "",
        },
      } as SettingsType; // Cast to SettingsType
    } catch (error) {
      console.error("Error parsing JSON to SettingsType:", error);
      return null;
    }
  },

  ObjectToJSON: (settings: SettingsType) => {
    try {
      return {
        name: settings.General.name,
        title: settings.General.title,
        headerLogoImageName: settings.General.headerLogoImageName,
        printLogo: settings.General.printLogo,
        municipality: settings.General.municipality,
        viewerMode: settings.General.viewerMode,
        default_toc_style: settings.General.default_toc_style,
        default_group: settings.General.default_group,
        default_tool: settings.General.default_tool,
        default_theme: settings.General.default_theme,
        tocType: settings.General.tocType,
        showWhatsNewPopupOnStartup: settings.General.showWhatsNewPopupOnStartup,
        disableRightClickMenu: settings.General.disableRightClickMenu,
        defaultZoom: settings.General.defaultZoom,
        feedback_contact: settings.General.feedback_contact,
        centerCoords: settings.General.centerCoords,
        extent: settings.General.extent,
        search: settings.Search,
        mainSidebarItems: {
          hideTools: settings.Tools.hideTools,
          hideThemes: settings.Themes.hideThemes,
          hideLayers: settings.Layers.hideLayers,
          hideMyMaps: settings.MyMaps.hideMyMaps,
          hideReports: settings.Reports.hideReports,
          tools: {
            title: settings.Tools.tools?.title,
          },
          themes: {
            title: settings.Themes.themes?.title,
          },
        },
        controls: settings.General.controls,
        rightClickMenuVisibility: settings.General.rightClickMenuVisibility,
        drawingOptionsToolsMenuVisibility: settings.General.drawingOptionsToolsMenuVisibility,
        baseMapServices: settings.Basemaps,
        toc: {
          sources: settings.Layers.toc?.sources || [],
        },
        sidebarToolComponents: settings.Tools.sidebarToolComponents || [],
        sidebarThemeComponents: settings.Themes.sidebarThemeComponents || [],
      };
    } catch (error) {
      console.error("Error converting SettingsType to JSON:", error);
      return "";
    }
  },

  handleChange: (newSettings: SettingsType) => {
    const { selectedVersion, ObjectToJSON } = get();
    if (!selectedVersion) return;

    const newJson = ObjectToJSON(newSettings);

    set({
      selectedSettings: newSettings,
      selectedVersion: {
        ...selectedVersion,
        json: newJson,
      },
    });
  },

  updateSelectedVersion: (json: string) => {
    const { selectedVersion, JSONToObject } = get();
    if (!selectedVersion) return;

    const parsedSettings = JSONToObject(json);
    if (!parsedSettings) return;

    set({
      selectedSettings: parsedSettings,
    });
  },
}));

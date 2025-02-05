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
  settings: SettingsType | null;
  unalteredVersion: tbl_map_settings_json | null;
  hasChanges: () => boolean;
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
  fetchVersions: () => Promise<void>;
  refreshVersions: () => Promise<void>;
  deleteMap: () => Promise<boolean>;
  selectVersion: (version: tbl_map_settings_json) => Promise<void>;
  updateVersion: (updatedJson: string) => void;
  saveVersion: () => Promise<void>;
  publishVersion: (versionId: string) => Promise<void>;

  // New utility functions
  JSONToObject: (jsonString: string) => SettingsType | null;
  ObjectToJSON: (newSettings: SettingsType) => object;

  handleChange: (newSettings: SettingsType) => void;

  updateSelectedVersion: (json: string) => void;

  // NEW: Validate the map name
  validateMapName: (newName: string) => Promise<{ isValid: boolean; error?: string }>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Initial state
  searchCategories: [],
  defaultTemplate: null,
  mapConfig: null,
  versions: [],
  selectedVersion: null,
  settings: null,
  unalteredVersion: null,
  // Basic setters
  setSearchCategories: (categories) => set({ searchCategories: categories }),
  setDefaultTemplate: (config) => set({ defaultTemplate: config }),
  setMapConfig: (config) => set({ mapConfig: config }),
  setVersions: (versions) => set({ versions }),
  setSelectedVersion: (version) => set({ selectedVersion: version }),
  setSettings: (settings) => set({ settings: settings }),
  setUnalteredVersion: (version) => set({ unalteredVersion: version }),
  fetchSearchCategories: async () => {
    const searchTypeApi = `https://opengis.simcoe.ca/api_v2/public/search/types`;
    try {
      const response = await axiosInstance.get(searchTypeApi);
      set({ searchCategories: ["All", ...response.data] });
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
        set({
          selectedVersion: { ...activeVersion, json: JSON.parse(activeVersion.json) },
          unalteredVersion: { ...activeVersion, json: JSON.parse(activeVersion.json) },
          settings: get().JSONToObject(JSON.parse(activeVersion.json)),
        });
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
      let parsed: any = {}; // eslint-disable-line @typescript-eslint/no-explicit-any
      // Check if jsonString is of type string
      if (typeof jsonString !== "string") {
        parsed = jsonString;
      } else {
        parsed = JSON.parse(jsonString) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
      }
      return {
        General: {
          favicon: parsed.favicon,
          title: parsed.title || parsed.name,
          allowIdentifyExport: parsed.allowIdentifyExport,
          headerLogoImageName: parsed.headerLogoImageName,
          viewerMode: parsed.viewerMode,
          showWhatsNewPopupOnStartup: parsed.showWhatsNewPopupOnStartup,
          whatsNewUrl: parsed.whatsNewUrl,
          showTermsOnStartup: parsed.showTermsOnStartup,
          termsUrl: parsed.termsUrl,
          showFeedbackMessageOnStartup: parsed.showFeedbackMessageOnStartup,
          leftClickIdentify: parsed.leftClickIdentify,
          allowIdentityExport: parsed.allowIdentityExport,
          showFloatingMenuHeader: parsed.showFloatingMenuHeader,
          disableRightClickMenu: parsed.disableRightClickMenu,
          defaultZoom: parsed.zoom_level || parsed.defaultZoom,
          showHelpButtonInsteadOfFeedback: parsed.showHelpButtonInsteadOfFeedback,
          helpUrl: parsed.helpUrl,
          feedback_contact: parsed.feedback_contact,
          feedbackUrl: parsed.feedbackUrl,
          centerCoords: (parsed.centerCoords || parsed.center?.split(","))?.map(Number).filter((n: number) => !isNaN(n)), // eslint-disable-line @typescript-eslint/no-explicit-any
          maxZoom: parsed.maxZoom,
          controls: {
            rotate: parsed.controls?.rotate ?? false,
            fullScreen: parsed.controls?.fullScreen ?? true,
            zoomInOut: parsed.controls?.zoomInOut ?? true,
            currentLocation: parsed.controls?.currentLocation ?? true,
            zoomExtent: parsed.controls?.zoomExtent ?? true,
            scale: parsed.controls?.scale ?? true,
            scaleLine: parsed.controls?.scaleLine ?? true,
            basemap: parsed.controls?.basemap ?? true,
            gitHubButton: parsed.controls?.gitHubButton ?? true,
            scaleSelector: parsed.controls?.scaleSelector ?? false,
          },
          rightClickMenuVisibility: {
            basic_mode: parsed.rightClickMenuVisibility?.basic_mode ?? true,
            property_click: parsed.rightClickMenuVisibility?.property_click ?? true,
            add_mymaps: parsed.rightClickMenuVisibility?.add_mymaps ?? true,
            save_map_extent: parsed.rightClickMenuVisibility?.save_map_extent ?? true,
            report_problem: parsed.rightClickMenuVisibility?.report_problem ?? true,
            identify: parsed.rightClickMenuVisibility?.identify ?? true,
            google_maps: parsed.rightClickMenuVisibility?.google_maps ?? true,
            more: parsed.rightClickMenuVisibility?.more ?? true,
          },
        },
        Layers: {
          hideLayers: parsed.mainSidebarItems?.hideLayers,
          tocType: parsed.default_toc_style,
          defaultGroup: parsed.default_group,
          sources: parsed.sources,
          helpLink: parsed.toc?.helpLink,
        },
        Search: {
          municipality: parsed.municipality,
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
          sidebarToolComponents: parsed.sidebarToolComponents
            ? [
                ...parsed.sidebarToolComponents,
                {
                  id: 3,
                  name: "Print",
                  componentName: "Print",
                  printLogo: parsed.printLogo,
                  printUrl: parsed.printUrl,
                },
              ]
            : [
                {
                  id: 3,
                  name: "Print",
                  componentName: "Print",
                  printLogo: parsed.printLogo,
                  printUrl: parsed.printUrl,
                },
              ],
        },
        MyMaps: {
          hideMyMaps: parsed.mainSidebarItems?.hideMyMaps,
          mailingLabelUsePartnerData: parsed.mailingLabelUsePartnerData,
          // feature_report: parsed.mainSidebarItems?.feature_report,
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
      } as SettingsType;
    } catch (error) {
      console.error("Error parsing JSON to SettingsType:", error);
      return null;
    }
  },

  ObjectToJSON: (updatedSettings: SettingsType) => {
    try {
      return {
        // General settings
        favicon: updatedSettings.General.favicon,
        title: updatedSettings.General.title,
        headerLogoImageName: updatedSettings.General.headerLogoImageName,
        municipality: updatedSettings.Search.municipality,
        viewerMode: updatedSettings.General.viewerMode,
        showWhatsNewPopupOnStartup: updatedSettings.General.showWhatsNewPopupOnStartup,
        whatsNewUrl: updatedSettings.General.whatsNewUrl,
        showTermsOnStartup: updatedSettings.General.showTermsOnStartup,
        termsUrl: updatedSettings.General.termsUrl,
        showFeedbackMessageOnStartup: updatedSettings.General.showFeedbackMessageOnStartup,
        leftClickIdentify: updatedSettings.General.leftClickIdentify,
        allowIdentityExport: updatedSettings.General.allowIdentityExport,
        showFloatingMenuHeader: updatedSettings.General.showFloatingMenuHeader,
        defaultZoom: updatedSettings.General.defaultZoom,
        showHelpButtonInsteadOfFeedback: updatedSettings.General.showHelpButtonInsteadOfFeedback,
        helpUrl: updatedSettings.General.helpUrl,
        feedback_contact: updatedSettings.General.feedback_contact,
        feedbackUrl: updatedSettings.General.feedbackUrl,
        centerCoords: updatedSettings.General.centerCoords,
        maxZoom: updatedSettings.General.maxZoom,
        controls: updatedSettings.General.controls,
        rightClickMenuVisibility: updatedSettings.General.rightClickMenuVisibility,

        // Search settings
        search: updatedSettings.Search,

        // Basemap settings
        baseMapServices: {
          imageryServices: updatedSettings.Basemaps.imageryServices,
        },

        // Sidebar items
        mainSidebarItems: {
          hideTools: updatedSettings.Tools.hideTools,
          hideThemes: updatedSettings.Themes.hideThemes,
          hideLayers: updatedSettings.Layers.hideLayers,
          hideMyMaps: updatedSettings.MyMaps.hideMyMaps,
          hideReports: updatedSettings.Reports.hideReports,
          default_tool: updatedSettings.Tools.default_tool,
          default_theme: updatedSettings.Themes.default_theme,
          tools: updatedSettings.Tools.tools,
          themes: updatedSettings.Themes.themes,
        },

        // Components
        sidebarToolComponents: updatedSettings.Tools.sidebarToolComponents,
        sidebarThemeComponents: updatedSettings.Themes.sidebarThemeComponents,

        // Layer settings
        default_toc_style: updatedSettings.Layers.tocType,
        default_group: updatedSettings.Layers.defaultGroup,
        sources: updatedSettings.Layers.sources,
        toc: {
          helpLink: updatedSettings.Layers.toc?.helpLink,
        },

        // Security settings
        security: {
          is_secured: updatedSettings.Security.is_secured,
          allowed_roles: updatedSettings.Security.allowed_roles,
          editor_roles: updatedSettings.Security.editor_roles,
        },
      } as Record<string, unknown>;
    } catch (error) {
      console.error("Error converting SettingsType to JSON:", error);
      return {};
    }
  },

  handleChange: (newSettings: SettingsType) => {
    const { selectedVersion, ObjectToJSON } = get();
    if (!selectedVersion) return;

    const newJson = ObjectToJSON(newSettings);

    set({
      settings: newSettings,
      selectedVersion: {
        ...selectedVersion,
        json: JSON.parse(JSON.stringify(newJson)),
      },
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
}));

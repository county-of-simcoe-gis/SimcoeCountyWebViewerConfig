import React, { useEffect, useState, useCallback } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import { ThemeType } from "@/interfaces/ThemeType";
import { FaLock, FaLockOpen } from "react-icons/fa";
import CommercialRealEstate from "./CommercialRealEstate";
import { ThemeCommercialRealEstateType } from "@/interfaces/ThemeCommercialRealEstateType";
import Zoning from "./Zoning";
import { ThemeZoningType } from "@/interfaces/ThemeZoningType";
import Avl from "./Avl";
import RevertButton from "./RevertButton";
import Tooltip from "./Tooltip";
import axiosInstance from "@/lib/axiosInstance";
import { tbl_opengis_sidebar_components } from "@prisma/client";
// import { ThemeAvlType } from "@/interfaces/ThemeAvlType";

const ThemeSettings: React.FC = () => {
  const { settings, handleChange, mapConfig } = useSettingsStore();

  const [availableThemes, setAvailableThemes] = useState<tbl_opengis_sidebar_components[]>([]);

  const [selectedDescription, setSelectedDescription] = useState<string | null>(null);
  const [selectedCRETheme, setSelectedCRETheme] = useState<string | null>(null);
  const [selectedCREComponent, setSelectedCREComponent] = useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeCommercialRealEstateType | Record<string, unknown>;
  } | null>(null);
  const [selectedZoningTheme, setSelectedZoningTheme] = useState<string | null>(null);
  const [selectedZoningComponent, setSelectedZoningComponent] = useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeZoningType | Record<string, unknown>;
  } | null>(null);
  const [selectedAvlTheme, setSelectedAvlTheme] = useState<string | null>(null);
  const [selectedAvlComponent, setSelectedAvlComponent] = useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: Record<string, unknown>;
  } | null>(null);

  const handleThemeChange = useCallback(
    (key: string, value: string | boolean) => {
      const updatedSettings = {
        ...settings!,
        Themes: {
          ...settings?.Themes,
          [key]: value,
        },
      } as SettingsType;
      handleChange(updatedSettings);
    },
    [settings, handleChange],
  );

  // Initialize title to "Themes" if it's blank, but don't mark it as changed
  useEffect(() => {
    if (!settings?.Themes || settings.Themes.title !== undefined) return;

    const updatedSettings = {
      ...settings,
      Themes: {
        ...settings.Themes,
        title: "Themes",
      },
    } as SettingsType;

    const updatedDefaultSettings = {
      ...settings,
      Themes: {
        ...settings.Themes,
        title: "Themes",
      },
    } as SettingsType;

    handleChange(updatedSettings, updatedDefaultSettings);
  }, [settings, handleChange]);

  useEffect(() => {
    const fetchThemes = async () => {
      const response = await axiosInstance.get<tbl_opengis_sidebar_components[]>(`/sidebarComponents?component_type=THEME${mapConfig?.is_secured ? "" : "&is_secure=false"}`);
      setAvailableThemes(response.data);
    };
    fetchThemes();
  }, [mapConfig?.is_secured]);

  const mergeThemeComponentsById = useCallback((components: ThemeType[]): ThemeType[] => {
    const merged = new Map<number, ThemeType>();
    const withoutId: ThemeType[] = [];

    components.forEach((component) => {
      const id = typeof component.id === "number" && Number.isFinite(component.id) ? component.id : 0;
      const componentName = component.componentName?.trim() || "";

      if (id <= 0) {
        withoutId.push({ ...component, componentName });
        return;
      }

      const normalized = { ...component, id, componentName };
      const existing = merged.get(id);

      if (!existing) {
        merged.set(id, normalized);
        return;
      }

      const existingHasName = !!existing.componentName?.trim();
      const incomingHasName = !!normalized.componentName?.trim();

      if (incomingHasName && !existingHasName) {
        merged.set(id, { ...existing, ...normalized });
      } else if (!incomingHasName && existingHasName) {
        merged.set(id, { ...normalized, ...existing });
      } else {
        merged.set(id, { ...existing, ...normalized });
      }
    });

    return [...merged.values(), ...withoutId];
  }, []);

  const normalizedSidebarThemes = mergeThemeComponentsById(settings?.Themes.sidebarThemeComponents || []);

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="form-control mb-4">
        <label className="label cursor-pointer justify-start gap-2">
          <span className="label-text flex items-center gap-2">
            Hide Themes
            <RevertButton field="Themes.hideThemes" />
          </span>
          <Tooltip text="This will hide the Themes tab completely from the left sidebar" />
          <input
            type="checkbox"
            name="hideThemes"
            className="toggle toggle-primary ml-auto"
            checked={settings?.Themes.hideThemes === true}
            onChange={(e) => handleThemeChange("hideThemes", e.target.checked)}
          />
        </label>
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="title">
          <span className="label-text flex items-center gap-2">
            Title
            <RevertButton field="Themes.title" />
            <Tooltip text="This is the name of TAB for the Themes in the sidebar" />
          </span>
          <span className="label-text-alt text-error">*Required</span>
        </label>
        <input
          id="title"
          className={`input input-bordered ${!settings?.Themes?.title && settings?.Themes?.title !== "" ? "input-error" : ""}`}
          type="text"
          required
          value={settings?.Themes?.title || "Themes"}
          onChange={(e) => handleThemeChange("title", e.target.value)}
        />
        {!settings?.Themes?.title && settings?.Themes?.title !== "" && (
          <label className="label">
            <span className="label-text-alt text-error">Title cannot be empty</span>
          </label>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="default-theme" className="block mb-1 flex items-center gap-2">
          Default Theme
          <RevertButton field="Themes.default_theme" />
          <Tooltip text="This theme will load automatically when the page is loaded" />
        </label>
        <select id="default-theme" className="select select-bordered w-full" value={settings?.Themes.default_theme ?? ""} onChange={(e) => handleThemeChange("default_theme", e.target.value)}>
          <option value="">None</option>
          {availableThemes.map((theme) => (
            <option key={theme.component_name ?? ""} value={theme.name ?? ""}>
              {theme.name ?? ""}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          Available Themes
          <RevertButton field="Themes.sidebarThemeComponents" />
          <Tooltip text="Check off any Themes you don't want included in your map. The lock symbol shows if this theme is secured and should not be included in a public map." />
        </h3>
        <ul className="space-y-2">
          {availableThemes.map((theme) => {
            const themeId = theme.component_id ?? 0;
            const themeComponentName = theme.component_name ?? "";
            const currentTheme = normalizedSidebarThemes.find((t) => t.componentName === themeComponentName || t.id === themeId);
            let isDisabled = currentTheme?.disable === true;
            if (
              mapConfig?.is_secured &&
              ["Campus", "OneCall", "AppTrack", "Five11LiveFeeds", "Broadband", "Zoning", "CommercialRealEstate", "RoadConstruction"].includes(theme.component_name ?? "") &&
              currentTheme === undefined
            ) {
              isDisabled = true;
            }
            return (
              <li key={theme.component_name} className={`flex items-center gap-4 p-2 bg-base-100 rounded ${isDisabled ? "opacity-50" : ""}`}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={() => {
                      const currentThemes = mergeThemeComponentsById(settings?.Themes.sidebarThemeComponents || []);
                      let updatedComponents: ThemeType[];

                      const existingTheme = currentThemes.find((t) => t.componentName === themeComponentName || t.id === themeId);
                      if (!existingTheme) {
                        // Theme doesn't exist, add it with disable: true
                        updatedComponents = [
                          ...currentThemes,
                          {
                            id: themeId,
                            componentName: themeComponentName,
                            disable: true,
                          },
                        ];
                      } else {
                        // Theme exists, update its disable property
                        updatedComponents = currentThemes.map((t) => {
                          if (t.componentName === themeComponentName || t.id === themeId) {
                            return {
                              ...t,
                              id: themeId,
                              componentName: themeComponentName,
                              disable: !t.disable,
                            };
                          }
                          return t;
                        });
                      }

                      handleChange({
                        ...settings!,
                        Themes: {
                          ...settings?.Themes,
                          sidebarThemeComponents: updatedComponents,
                        },
                      } as SettingsType);
                    }}
                    className="checkbox"
                  />
                  <span>Exclude</span>
                </label>
                <input type="text" value={theme.name ?? ""} readOnly className="input input-bordered input-sm flex-1" disabled={isDisabled} />
                <div className="flex items-center gap-2">{theme.is_secure ? <FaLock className="text-lg" /> : <FaLockOpen className="text-lg" />}</div>
                <input
                  type="text"
                  value={theme.description ?? ""}
                  readOnly
                  className="input input-bordered input-sm w-full truncate cursor-pointer hover:bg-base-200"
                  onClick={() => isDisabled && setSelectedDescription(theme.description)}
                  disabled={isDisabled}
                />
                {theme.component_name?.toLowerCase() === "commercialrealestate" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for CommercialRealEstate
                      const creComponent = {
                        id: theme.component_id ?? 0,
                        componentName: theme.component_name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.component_name)?.config || {},
                      } as const;
                      setSelectedCRETheme(theme.name);
                      setSelectedCREComponent(
                        creComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        },
                      );
                    }}
                  >
                    Configure
                  </button>
                )}
                {theme.component_name?.toLowerCase() === "zoning" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for Zoning
                      const zoningComponent = {
                        id: theme.component_id ?? 0,
                        componentName: theme.component_name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.component_name)?.config || {},
                      } as const;
                      setSelectedZoningTheme(theme.name);
                      setSelectedZoningComponent(
                        zoningComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        },
                      );
                    }}
                  >
                    Configure
                  </button>
                )}
                {theme.component_name?.toLowerCase() === "avl" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for AVL
                      const avlComponent = {
                        id: theme.component_id ?? 0,
                        componentName: theme.component_name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.component_name)?.config || {},
                      };
                      setSelectedAvlTheme(theme.name);
                      setSelectedAvlComponent(
                        avlComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        },
                      );
                    }}
                  >
                    Configure
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {selectedDescription && (
        <dialog className="modal modal-open" aria-modal="true" role="dialog">
          <div className="modal-box">
            <div className="sticky top-0 z-10 bg-base-100 pb-2 flex justify-between items-center">
              <h3 className="font-bold text-lg">Description</h3>
              <button className="btn btn-sm btn-circle" onClick={() => setSelectedDescription(null)}>
                ✕
              </button>
            </div>
            <p className="whitespace-pre-wrap">{selectedDescription}</p>
            <div className="modal-action">
              <button className="btn" onClick={() => setSelectedDescription(null)}>
                Close
              </button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={() => setSelectedDescription(null)}>Dismiss</button>
          </form>
        </dialog>
      )}

      {selectedCRETheme && selectedCREComponent && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl w-full relative">
            <button
              className="btn btn-sm btn-circle absolute right-2 top-2"
              onClick={() => {
                setSelectedCRETheme(null);
                setSelectedCREComponent(null);
              }}
            >
              ✕
            </button>
            <h3 className="font-bold text-lg mb-4">Commercial Real Estate Settings</h3>
            <CommercialRealEstate
              themeName={selectedCRETheme}
              themeComponent={selectedCREComponent}
              onClose={() => {
                setSelectedCRETheme(null);
                setSelectedCREComponent(null);
              }}
            />
          </div>
          <form method="dialog" className="modal-backdrop">
            <button
              name="btnCloseCRESettings"
              onClick={() => {
                setSelectedCRETheme(null);
                setSelectedCREComponent(null);
              }}
            >
              Dismiss
            </button>
          </form>
        </dialog>
      )}

      {selectedZoningTheme && selectedZoningComponent && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl w-full relative">
            <button
              className="btn btn-sm btn-circle absolute right-2 top-2"
              onClick={() => {
                setSelectedZoningTheme(null);
                setSelectedZoningComponent(null);
              }}
            >
              ✕
            </button>
            <h3 className="font-bold text-lg mb-4">Zoning Settings</h3>
            <Zoning
              themeName={selectedZoningTheme}
              themeComponent={selectedZoningComponent}
              onClose={() => {
                setSelectedZoningTheme(null);
                setSelectedZoningComponent(null);
              }}
            />
          </div>
          <form method="dialog" className="modal-backdrop">
            <button
              name="btnCloseZoningSettings"
              onClick={() => {
                setSelectedZoningTheme(null);
                setSelectedZoningComponent(null);
              }}
            >
              Dismiss
            </button>
          </form>
        </dialog>
      )}

      {selectedAvlTheme && selectedAvlComponent && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl w-full relative">
            <button
              className="btn btn-sm btn-circle absolute right-2 top-2"
              onClick={() => {
                setSelectedAvlTheme(null);
                setSelectedAvlComponent(null);
              }}
            >
              ✕
            </button>
            <h3 className="font-bold text-lg mb-4">AVL Settings</h3>
            <Avl
              themeName={selectedAvlTheme}
              themeComponent={selectedAvlComponent}
              onClose={() => {
                setSelectedAvlTheme(null);
                setSelectedAvlComponent(null);
              }}
            />
          </div>
          <form method="dialog" className="modal-backdrop">
            <button
              name="btnCloseAvlSettings"
              onClick={() => {
                setSelectedAvlTheme(null);
                setSelectedAvlComponent(null);
              }}
            >
              Dismiss
            </button>
          </form>
        </dialog>
      )}
    </div>
  );
};

export default ThemeSettings;

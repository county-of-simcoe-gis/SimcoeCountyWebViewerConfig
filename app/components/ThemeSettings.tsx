import React from "react";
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
// import { ThemeAvlType } from "@/interfaces/ThemeAvlType";

const ThemeSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [availableThemes, setAvailableThemes] = React.useState<
    Array<{
      id: number;
      name: string;
      is_secure: boolean;
      description: string;
      component_type: string;
      image_url: string;
    }>
  >([]);
  const [selectedDescription, setSelectedDescription] = React.useState<string | null>(null);
  const [selectedCRETheme, setSelectedCRETheme] = React.useState<string | null>(null);
  const [selectedCREComponent, setSelectedCREComponent] = React.useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeCommercialRealEstateType | Record<string, unknown>;
  } | null>(null);
  const [selectedZoningTheme, setSelectedZoningTheme] = React.useState<string | null>(null);
  const [selectedZoningComponent, setSelectedZoningComponent] = React.useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ThemeZoningType | Record<string, unknown>;
  } | null>(null);
  const [selectedAvlTheme, setSelectedAvlTheme] = React.useState<string | null>(null);
  const [selectedAvlComponent, setSelectedAvlComponent] = React.useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: Record<string, unknown>;
  } | null>(null);

  const handleThemeChange = React.useCallback(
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
    [settings, handleChange]
  );

  // Initialize title to "Themes" if it's blank, but don't mark it as changed
  React.useEffect(() => {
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
  }, [settings?.Themes, handleChange]);

  React.useEffect(() => {
    const fetchThemes = async () => {
      const response = await fetch("/api/sidebarComponents?component_type=THEME");
      if (response.ok) {
        const data = await response.json();
        setAvailableThemes(data);
      }
    };
    fetchThemes();
  }, []);

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="mb-4">
        <label className="flex items-center gap-2">
          <span className="flex items-center gap-2">
            Hide Themes
            <RevertButton field="Themes.hideThemes" />
          </span>
          <input type="checkbox" checked={settings?.Themes.hideThemes === true} onChange={(e) => handleThemeChange("hideThemes", e.target.checked)} />
          <div className="tooltip" data-tip="This will hide the Themes tab completely from the left sidebar">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
        </label>
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="title">
          <span className="label-text flex items-center gap-2">
            Title
            <RevertButton field="Themes.title" />
            <div className="tooltip" data-tip="This is the name of TAB for the Themes in the sidebar">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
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
          <div className="tooltip" data-tip="This theme will load automatically when the page is loaded">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
        </label>
        <select id="default-theme" className="select select-bordered w-full" value={settings?.Themes.default_theme ?? ""} onChange={(e) => handleThemeChange("default_theme", e.target.value)}>
          <option value="">None</option>
          {availableThemes.map((theme) => (
            <option key={theme.name} value={theme.name}>
              {theme.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          Available Themes
          <RevertButton field="Themes.sidebarThemeComponents" />
          <div className="tooltip" data-tip="Check off any Themes you don't want included in your map. The lock symbol shows if this theme is secured and should not be included in a public map.">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-4 h-4 stroke-current bg-blue-100 rounded-full">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
        </h3>
        <ul className="space-y-2">
          {availableThemes.map((theme) => {
            const isDisabled = settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.name)?.disable === true;

            return (
              <li key={theme.name} className={`flex items-center gap-4 p-2 bg-base-100 rounded ${isDisabled ? "opacity-50" : ""}`}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={() => {
                      const currentThemes = settings?.Themes.sidebarThemeComponents || [];
                      let updatedComponents: ThemeType[];

                      const existingTheme = currentThemes.find((t) => t.componentName === theme.name);
                      if (!existingTheme) {
                        // Theme doesn't exist, add it with disable: true
                        updatedComponents = [
                          ...currentThemes,
                          {
                            id: theme.id,
                            componentName: theme.name,
                            disable: true,
                          },
                        ];
                      } else {
                        // Theme exists, update its disable property
                        updatedComponents = currentThemes.map((t) => {
                          if (t.componentName === theme.name) {
                            return {
                              ...t,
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
                <input type="text" value={theme.name} readOnly className="input input-bordered input-sm flex-1" disabled={isDisabled} />
                <div className="flex items-center gap-2">{theme.is_secure ? <FaLock className="text-lg" /> : <FaLockOpen className="text-lg" />}</div>
                <input
                  type="text"
                  value={theme.description}
                  readOnly
                  className="input input-bordered input-sm w-full truncate cursor-pointer hover:bg-base-200"
                  onClick={() => !isDisabled && setSelectedDescription(theme.description)}
                  disabled={isDisabled}
                />
                {theme.name.toLowerCase() === "commercial real estate" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for CommercialRealEstate
                      const creComponent = {
                        id: theme.id,
                        componentName: theme.name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.name)?.config || {},
                      } as const;
                      setSelectedCRETheme(theme.name);
                      setSelectedCREComponent(
                        creComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        }
                      );
                    }}
                  >
                    Configure
                  </button>
                )}
                {theme.name.toLowerCase() === "zoning" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for Zoning
                      const zoningComponent = {
                        id: theme.id,
                        componentName: theme.name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.name)?.config || {},
                      } as const;
                      setSelectedZoningTheme(theme.name);
                      setSelectedZoningComponent(
                        zoningComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        }
                      );
                    }}
                  >
                    Configure
                  </button>
                )}
                {theme.name.toLowerCase() === "avl" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for AVL
                      const avlComponent = {
                        id: theme.id,
                        componentName: theme.name,
                        disable: false,
                        config: settings?.Themes.sidebarThemeComponents?.find((t) => t.componentName === theme.name)?.config || {},
                      };
                      setSelectedAvlTheme(theme.name);
                      setSelectedAvlComponent(
                        avlComponent as {
                          id: number;
                          componentName: string;
                          disable: boolean;
                          config?: Record<string, unknown>;
                        }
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

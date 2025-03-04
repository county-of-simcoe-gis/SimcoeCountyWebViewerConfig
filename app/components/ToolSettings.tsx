import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import { ToolUpdateType } from "@/interfaces/ToolType";
import { ToolPrintType } from "@/interfaces/ToolPrintType";
import PrintSettings from "./PrintSettings";
import { FaLock, FaLockOpen } from "react-icons/fa";
import RevertButton from "./RevertButton";

const ToolSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [availableTools, setAvailableTools] = React.useState<
    Array<{
      id: number;
      name: string;
      is_secure: boolean;
      description: string;
      component_type: string;
      image_url: string;
    }>
  >([]);
  const [selectedPrintTool, setSelectedPrintTool] = React.useState<string | null>(null);
  const [selectedDescription, setSelectedDescription] = React.useState<string | null>(null);
  const [selectedPrintComponent, setSelectedPrintComponent] = React.useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ToolPrintType;
  } | null>(null);

  const handleToolChange = React.useCallback(
    (key: string, value: string | boolean) => {
      const updatedSettings = {
        ...settings!,
        Tools: {
          ...settings?.Tools,
          [key]: value,
        },
      } as SettingsType;
      handleChange(updatedSettings);
    },
    [settings, handleChange]
  );

  // Initialize title to "Tools" if it's blank, but don't mark it as changed
  React.useEffect(() => {
    if (!settings?.Tools || settings.Tools.title !== undefined) return;

    // Create both settings and defaultSettings with "Tools" as the title
    const updatedSettings = {
      ...settings,
      Tools: {
        ...settings.Tools,
        title: "Tools",
      },
    } as SettingsType;

    const updatedDefaultSettings = {
      ...settings,
      Tools: {
        ...settings.Tools,
        title: "Tools",
      },
    } as SettingsType;

    handleChange(updatedSettings, updatedDefaultSettings);
  }, [settings?.Tools, handleChange]);

  React.useEffect(() => {
    const fetchTools = async () => {
      const response = await fetch("/api/sidebarComponents?component_type=TOOL");
      if (response.ok) {
        const data = await response.json();
        setAvailableTools(data);
      }
    };
    fetchTools();
  }, []);

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="mb-4">
        <label className="flex items-center gap-2">
          <span className="flex items-center gap-2">
            Hide Tools
            <RevertButton field="Tools.hideTools" />
          </span>
          <input type="checkbox" checked={settings?.Tools.hideTools === true} onChange={(e) => handleToolChange("hideTools", e.target.checked)} />
          <div className="tooltip" data-tip="This will hide the Tools tab completely from the left sidebar">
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
            <RevertButton field="Tools.title" />
            <div className="tooltip" data-tip="This is the name of TAB for the Tools in the sidebar">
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
          className={`input input-bordered ${!settings?.Tools?.title && settings?.Tools?.title !== "" ? "input-error" : ""}`}
          type="text"
          required
          value={settings?.Tools?.title || "Tools"}
          onChange={(e) => handleToolChange("title", e.target.value)}
        />
        {!settings?.Tools?.title && settings?.Tools?.title !== "" && (
          <label className="label">
            <span className="label-text-alt text-error">Title cannot be empty</span>
          </label>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="default-tool" className="block mb-1 flex items-center gap-2">
          Default Tool
          <RevertButton field="Tools.default_tool" />
          <div className="tooltip" data-tip="This tool will load automatically when the page is loaded">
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
        <select id="default-tool" className="select select-bordered w-full" value={settings?.Tools.default_tool ?? ""} onChange={(e) => handleToolChange("default_tool", e.target.value)}>
          <option value="">None</option>
          {availableTools.map((tool) => (
            <option key={tool.name} value={tool.name}>
              {tool.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          Available Tools
          <RevertButton field="Tools.sidebarToolComponents" />
          <div
            className="tooltip"
            data-tip='Check off any Tools you don&apos;t want included in your map. If you see "..." to the right of the Tool it means there are more options you can set.  The lock symbol shows if this tool is secured and should not be included in a public map.'
          >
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
          {availableTools.map((tool) => {
            // const isSelected = settings?.Tools.sidebarToolComponents?.some((t) => t.componentName === tool.name);
            const isDisabled = settings?.Tools.sidebarToolComponents?.find((t) => t.componentName === tool.name)?.disable ?? false;

            return (
              <li key={tool.name} className={`flex items-center gap-4 p-2 bg-base-100 rounded ${isDisabled ? "opacity-50" : ""}`}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={() => {
                      const currentTools = settings?.Tools.sidebarToolComponents || [];
                      let updatedComponents: ToolUpdateType[];

                      const existingTool = currentTools.find((t) => t.componentName === tool.name);
                      if (!existingTool) {
                        // Tool doesn't exist, add it with disable: true
                        updatedComponents = [
                          ...currentTools,
                          {
                            id: tool.id,
                            componentName: tool.name,
                            disable: true,
                          },
                        ];
                      } else {
                        // Tool exists, update its disable property
                        updatedComponents = currentTools.map((t) => {
                          if (t.componentName === tool.name) {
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
                        Tools: {
                          ...settings?.Tools,
                          sidebarToolComponents: updatedComponents,
                        },
                      } as SettingsType);
                    }}
                    className="checkbox"
                  />
                  <span>Exclude</span>
                </label>
                <input type="text" value={tool.name} readOnly className="input input-bordered input-sm flex-1" disabled={isDisabled} />
                <div className="flex items-center gap-2">{tool.is_secure ? <FaLock className="text-lg" /> : <FaLockOpen className="text-lg" />}</div>
                <input
                  type="text"
                  value={tool.description}
                  readOnly
                  className="input input-bordered input-sm w-full truncate cursor-pointer hover:bg-base-200"
                  onClick={() => !isDisabled && setSelectedDescription(tool.description)}
                  disabled={isDisabled}
                />
                {tool.name.toLowerCase() === "print" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for PrintSettings
                      const printComponent = {
                        id: tool.id,
                        componentName: tool.name,
                        disable: false,
                        config: settings?.Tools.sidebarToolComponents?.find((t) => t.componentName === tool.name)?.config || {},
                      };
                      setSelectedPrintTool(tool.name);
                      setSelectedPrintComponent(printComponent);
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

      {selectedPrintTool && selectedPrintComponent && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl w-full">
            <button
              className="btn btn-sm btn-circle absolute right-2 top-2"
              onClick={() => {
                setSelectedPrintTool(null);
                setSelectedPrintComponent(null);
              }}
            >
              ✕
            </button>
            <PrintSettings
              toolName={selectedPrintTool}
              toolComponent={selectedPrintComponent}
              onClose={() => {
                setSelectedPrintTool(null);
                setSelectedPrintComponent(null);
              }}
            />
          </div>
          <form method="dialog" className="modal-backdrop">
            <button
              name="btnClosePrintSettings"
              onClick={() => {
                setSelectedPrintTool(null);
                setSelectedPrintComponent(null);
              }}
            >
              Dismiss
            </button>
          </form>
        </dialog>
      )}

      {selectedDescription && (
        <dialog className="modal modal-open" aria-modal="true" role="dialog">
          <div className="modal-box">
            <button className="btn btn-sm btn-circle absolute right-2 top-2" onClick={() => setSelectedDescription(null)}>
              ✕
            </button>
            <h3 className="font-bold text-lg mb-4">Description</h3>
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
    </div>
  );
};

export default ToolSettings;

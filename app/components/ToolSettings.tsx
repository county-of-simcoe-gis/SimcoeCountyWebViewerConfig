import React, { useEffect, useState, useCallback } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";
import { ToolUpdateType } from "@/interfaces/ToolType";
import { ToolPrintType } from "@/interfaces/ToolPrintType";
import PrintSettings from "./PrintSettings";
import { FaLock, FaLockOpen } from "react-icons/fa";
import RevertButton from "./RevertButton";
import Tooltip from "./Tooltip";
import axiosInstance from "@/lib/axiosInstance";
import { tbl_opengis_sidebar_components } from "@prisma/client";

const ToolSettings: React.FC = () => {
  const { settings, handleChange, mapConfig } = useSettingsStore();

  type ToolComponentState = ToolUpdateType & { config?: ToolPrintType };

  const [availableTools, setAvailableTools] = useState<tbl_opengis_sidebar_components[]>([]);
  const [selectedPrintTool, setSelectedPrintTool] = useState<string | null>(null);
  const [selectedDescription, setSelectedDescription] = useState<string | null>(null);
  const [selectedPrintComponent, setSelectedPrintComponent] = useState<{
    id: number;
    componentName: string;
    disable: boolean;
    config?: ToolPrintType;
  } | null>(null);

  const handleToolChange = useCallback(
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
    [settings, handleChange],
  );

  // Initialize title to "Tools" if it's blank, but don't mark it as changed
  useEffect(() => {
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
  }, [settings, handleChange]);

  useEffect(() => {
    const fetchTools = async () => {
      const response = await axiosInstance.get<tbl_opengis_sidebar_components[]>(`/sidebarComponents?component_type=TOOL${mapConfig?.is_secured ? "" : "&is_secure=false"}`);
      setAvailableTools(response.data);
    };
    fetchTools();
  }, [mapConfig?.is_secured]);

  const mergeToolComponentsById = useCallback((components: ToolComponentState[]): ToolComponentState[] => {
    const merged = new Map<number, ToolComponentState>();
    const withoutId: ToolComponentState[] = [];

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

  const normalizedSidebarTools = mergeToolComponentsById((settings?.Tools.sidebarToolComponents || []) as ToolComponentState[]);

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <div className="form-control mb-4">
        <label className="label cursor-pointer justify-start gap-2">
          <span className="label-text flex items-center gap-2">
            Hide Tools
            <RevertButton field="Tools.hideTools" />
          </span>
          <Tooltip text="This will hide the Tools tab completely from the left sidebar" />
          <input
            type="checkbox"
            name="hideTools"
            className="toggle toggle-primary ml-auto"
            checked={settings?.Tools.hideTools === true}
            onChange={(e) => handleToolChange("hideTools", e.target.checked)}
          />
        </label>
      </div>
      <div className="form-control mb-5">
        <label className="label" htmlFor="title">
          <span className="label-text flex items-center gap-2">
            Title
            <RevertButton field="Tools.title" />
            <Tooltip text="This is the name of TAB for the Tools in the sidebar" />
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
          <Tooltip text="This tool will load automatically when the page is loaded" />
        </label>
        <select id="default-tool" className="select select-bordered w-full" value={settings?.Tools.default_tool ?? ""} onChange={(e) => handleToolChange("default_tool", e.target.value)}>
          <option value="">None</option>
          {availableTools.map((tool) => (
            <option key={tool.name ?? ""} value={tool.name ?? ""}>
              {tool.name ?? ""}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          Available Tools
          <RevertButton field="Tools.sidebarToolComponents" />
          <Tooltip text='Check off any Tools you don&apos;t want included in your map. If you see "..." to the right of the Tool it means there are more options you can set. The lock symbol shows if this tool is secured and should not be included in a public map.' />
        </h3>
        <ul className="space-y-2">
          {availableTools.map((tool) => {
            const toolId = tool.component_id ?? 0;
            const toolComponentName = tool.component_name ?? "";
            const isDisabled = normalizedSidebarTools.find((t) => t.id === toolId || t.componentName === toolComponentName)?.disable ?? false;

            return (
              <li key={tool.name} className={`flex items-center gap-4 p-2 bg-base-100 rounded ${isDisabled ? "opacity-50" : ""}`}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={() => {
                      const currentTools = mergeToolComponentsById((settings?.Tools.sidebarToolComponents || []) as ToolComponentState[]);
                      let updatedComponents: ToolComponentState[];

                      const existingTool = currentTools.find((t) => t.id === toolId || t.componentName === toolComponentName);
                      if (!existingTool) {
                        // Tool doesn't exist, add it with disable: true
                        updatedComponents = [
                          ...currentTools,
                          {
                            id: toolId,
                            componentName: toolComponentName,
                            disable: true,
                          },
                        ];
                      } else {
                        // Tool exists, update its disable property
                        updatedComponents = currentTools.map((t) => {
                          if (t.id === toolId || t.componentName === toolComponentName) {
                            return {
                              ...t,
                              id: toolId,
                              componentName: toolComponentName,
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
                <input type="text" value={tool.name ?? ""} readOnly className="input input-bordered input-sm flex-1" disabled={isDisabled} />
                <div className="flex items-center gap-2">{tool.is_secure ? <FaLock className="text-lg" /> : <FaLockOpen className="text-lg" />}</div>
                <input
                  type="text"
                  value={tool.description ?? ""}
                  readOnly
                  className="input input-bordered input-sm w-full truncate cursor-pointer hover:bg-base-200"
                  onClick={() => isDisabled && setSelectedDescription(tool.description)}
                  disabled={isDisabled}
                />
                {tool.component_name?.toLowerCase() === "print" && !isDisabled && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      // Create the component object for PrintSettings
                      const printComponent = {
                        id: toolId,
                        componentName: toolComponentName,
                        disable: false,
                        config: normalizedSidebarTools.find((t) => t.id === toolId || t.componentName === toolComponentName)?.config || {},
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

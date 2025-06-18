import React, { useState } from "react";
import { LayerSourceType, LayerSourceLayerBase } from "@/interfaces/LayerSourceType";
import { useSettingsStore } from "@/stores/settingsStore";
import LayerSource from "./LayerSource";
import CollapsiblePanel from "./CollapsiblePanel";
import ReorderableList from "./ReorderableList";
import { FaEdit, FaTrashAlt, FaBars, FaLock } from "react-icons/fa";
import RevertButton from "./RevertButton";
import PreviewLayers from "./previewLayers/PreviewLayers";
import Tooltip from "./Tooltip";

const LayerSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState<boolean>(false);

  const handleLayerSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        [name]: checked,
      },
    });
  };

  const handleTocTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        tocType: e.target.value as "FOLDER" | "LIST",
      },
    });
  };

  const handleSaveSource = (updatedSource: LayerSourceType) => {
    if (editingIndex === null) return;
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: settings?.Layers?.sources?.map((source, idx) => (idx === editingIndex ? updatedSource : source)) ?? [],
      },
    });
  };

  const handleRemoveSource = (index: number) => {
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: settings?.Layers?.sources?.filter((_, i) => i !== index) ?? [],
      },
    });
    if (editingIndex === index) setEditingIndex(null);
  };

  const handleReorderSources = (newSources: LayerSourceType[]) => {
    setEditingIndex(null);
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: newSources,
      },
    });
  };

  // New handler: adds a blank record and opens it for editing.
  const handleAddSource = () => {
    setShowPreview(false);
    const newSource: LayerSourceType = {
      type: "geoserver",
      layerUrl: "",
      primary: false,
      secure: false,
    };
    const currentSources = settings?.Layers?.sources || [];
    const updatedSources = [...currentSources, newSource];
    const newIndex = updatedSources.length - 1;
    handleChange({
      ...settings!,
      Layers: {
        ...settings?.Layers,
        sources: updatedSources,
      },
    });
    setEditingIndex(newIndex);
  };

  const renderSourceItem = (source: LayerSourceType, index: number) => (
    <div className="space-y-2" key={index}>
      <div className="flex justify-between items-center bg-base-200 p-2 rounded">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="flex items-center gap-2 w-48">
            <FaBars className="h-4 w-4 text-base-content/50" />
            <span className="text-sm text-base-content/70">{source.type ? source.type.charAt(0).toUpperCase() + source.type.slice(1) : "Geoserver"}</span>
            <span>{(source as LayerSourceLayerBase).name}</span>
          </div>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              title={source.layerUrl}
              className="input input-sm input-bordered w-full font-mono text-sm bg-base-300 overflow-x-auto whitespace-nowrap layer-source-url-input"
              value={source.layerUrl}
              readOnly
            />
          </div>
          <div className="flex items-center gap-4 w-48">
            <label className="cursor-pointer flex items-center gap-2">
              <input
                type="checkbox"
                className="checkbox checkbox-sm checkbox-primary"
                title="Primary"
                checked={source.primary || false}
                onChange={(e) => {
                  const updatedSource = { ...source, primary: e.target.checked };
                  handleChange({
                    ...settings!,
                    Layers: {
                      ...settings?.Layers,
                      sources: settings?.Layers?.sources?.map((s, idx) => (idx === index ? updatedSource : s)) ?? [],
                      hideLayers: settings?.Layers?.hideLayers,
                    },
                  });
                }}
              />
              <span className="text-sm">Primary</span>
            </label>
            {source.secure && <FaLock title="Secured" className="h-4 w-4 text-warning" />}
          </div>
        </div>
        <div className="space-x-2 ml-4">
          <button
            className={`btn btn-ghost btn-sm p-1 ${editingIndex === index ? "text-primary" : ""}`}
            onClick={() => setEditingIndex(editingIndex === index ? null : index)}
            title={editingIndex === index ? "Close edit" : "Edit source"}
          >
            <FaEdit className="h-4 w-4" />
          </button>
          <button className="btn btn-ghost btn-sm p-1 text-error" onClick={() => handleRemoveSource(index)} title="Remove source">
            <FaTrashAlt className="h-4 w-4" />
          </button>
        </div>
      </div>
      {editingIndex === index && (
        <div className="pl-8">
          <LayerSource onSave={handleSaveSource} source={source} />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Display Options Section */}
      <CollapsiblePanel title="Display Options" defaultOpen={true}>
        <div className="space-y-4">
          <div className="form-control">
            <label className="label cursor-pointer justify-start gap-2">
              <span className="label-text flex items-center gap-2">
                Hide Layers
                <RevertButton field="Layers.hideLayers" />
              </span>
              <Tooltip text="When enabled, the Layers tab will be hidden from the left sidebar" />
              <input
                type="checkbox"
                name="hideLayers"
                className="toggle toggle-primary ml-auto"
                checked={settings?.Layers?.hideLayers ?? false}
                onChange={handleLayerSettingsChange}
                aria-label="Hide layers toggle"
              />
            </label>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text flex items-center gap-2">
                Table of Contents Type
                <RevertButton field="Layers.tocType" />
                <Tooltip text="Choose between Folder (hierarchical) or List (flat) view for layer organization" />
              </span>
            </label>
            <select name="tocType" value={settings?.Layers?.tocType} onChange={handleTocTypeChange} className="select select-bordered w-full" aria-label="Table of contents type selector">
              <option value="FOLDER">Folder</option>
              <option value="LIST">List</option>
            </select>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Sources Section */}
      <CollapsiblePanel title="Layer Sources" defaultOpen={true}>
        <div className="space-y-4">
          <div className="form-control">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="label-text">Sources</span>
                <RevertButton field="Layers.sources" />
                <Tooltip text="Configure the layer sources that will be available in your map" />
              </div>
              <div className="flex gap-2">
                <button className={`btn ${showPreview ? "btn-secondary" : "btn-outline"} btn-sm`} onClick={() => setShowPreview(!showPreview)}>
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleAddSource}>
                  Add Source
                </button>
              </div>
            </div>

            {showPreview && settings?.Layers?.sources && settings.Layers.sources.length > 0 && (
              <div className="mt-4 p-4 bg-base-200 rounded-lg">
                <PreviewLayers sources={settings.Layers.sources} tocType={settings?.Layers?.tocType || "LIST"} />
              </div>
            )}

            <div className="bg-base-100 rounded-lg p-4 mt-4">
              <div className="flex items-center gap-4 px-2 mb-2 text-sm font-semibold text-base-content/70">
                <div className="w-48">Type / Name</div>
                <div className="flex-1">URL</div>
                <div className="w-48">Settings</div>
                <div className="w-[88px]">Actions</div>
              </div>
              <ReorderableList items={settings?.Layers?.sources || []} onReorder={handleReorderSources} renderItem={renderSourceItem} />
            </div>
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};

export default LayerSettings;

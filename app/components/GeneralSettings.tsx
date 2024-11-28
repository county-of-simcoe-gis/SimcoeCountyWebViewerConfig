import React, { useEffect, useState } from "react";
import { GeneralSettingsType } from "@/interfaces/GeneralSettingsType";
import { useModalStore } from "@/stores/modalStore";
import MapComponent from "./map/MapComponent";
import { FaMapMarkedAlt } from "react-icons/fa";
const TOC_STYLE_OPTIONS = ["LIST", "FOLDER"] as const;
const VIEWER_MODE_OPTIONS = ["basic", "advanced"] as const;

interface GeneralSettingsProps {
  settings: GeneralSettingsType;
  onUpdate: (updatedSettings: GeneralSettingsType) => void;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({ settings, onUpdate }) => {
  const { setChildren, setIsOpen } = useModalStore();

  const handleChange = (field: keyof GeneralSettingsType, value: any) => {
    onUpdate({
      ...settings,
      [field]: value,
    });
  };

  const handleBatchChange = (updates: Partial<GeneralSettingsType>) => {
    onUpdate({
      ...settings,
      ...updates,
    });
  };

  const handleControlChange = (control: keyof GeneralSettingsType["controls"], value: boolean) => {
    onUpdate({
      ...settings,
      controls: {
        ...settings.controls,
        [control]: value,
      },
    });
  };

  const openMap = () => {
    setChildren(
      <MapComponent
        centerCoordinates={settings.centerCoords}
        onUpdateView={(coordinates, extent, defaultZoom) => {
          // console.log("extent", extent);
          // console.log("defaultZoom", defaultZoom);
          // console.log("centerCoords", coordinates);
          handleBatchChange({ centerCoords: coordinates, extent: extent, defaultZoom: defaultZoom });
        }}
        extent={settings.extent}
        zoom={settings.defaultZoom}
      />
    );
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Title</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.title} onChange={(e) => handleChange("title", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Name</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.name} onChange={(e) => handleChange("name", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Municipality</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.municipality} onChange={(e) => handleChange("municipality", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Viewer Mode</span>
        </label>
        <select className="select select-bordered w-full" value={settings.viewerMode} onChange={(e) => handleChange("viewerMode", e.target.value)}>
          {VIEWER_MODE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Feedback Contact</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.feedback_contact} onChange={(e) => handleChange("feedback_contact", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Header Logo Image Name</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.headerLogoImageName} onChange={(e) => handleChange("headerLogoImageName", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">TOC Type</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.tocType} onChange={(e) => handleChange("tocType", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Default TOC Style</span>
        </label>
        <select className="select select-bordered w-full" value={settings.default_toc_style} onChange={(e) => handleChange("default_toc_style", e.target.value)}>
          {TOC_STYLE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Group</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.default_group} onChange={(e) => handleChange("default_group", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Tool</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.default_tool} onChange={(e) => handleChange("default_tool", e.target.value)} />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Default Theme</span>
        </label>
        <input type="text" className="input input-bordered" value={settings.default_theme} onChange={(e) => handleChange("default_theme", e.target.value)} />
      </div>

      <button className="btn btn-primary w-full sm:w-auto gap-2 hover:opacity-90 focus:ring-2" title="Set Default Map Location" onClick={openMap}>
        <FaMapMarkedAlt className="text-lg" />
        <span>Set Default Map Location</span>
      </button>

      <div className="form-control">
        <label className="cursor-pointer label">
          <span className="label-text">Disable Right Click Menu</span>
          <input type="checkbox" className="checkbox" checked={settings.disableRightClickMenu} onChange={(e) => handleChange("disableRightClickMenu", e.target.checked)} />
        </label>
      </div>

      <div className="form-control">
        <label className="cursor-pointer label">
          <span className="label-text">Show What's New Popup</span>
          <input type="checkbox" className="checkbox" checked={settings.showWhatsNewPopupOnStartup} onChange={(e) => handleChange("showWhatsNewPopupOnStartup", e.target.checked)} />
        </label>
      </div>

      <div className="divider">Controls</div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Rotate</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.rotate} onChange={(e) => handleControlChange("rotate", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Full Screen</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.fullScreen} onChange={(e) => handleControlChange("fullScreen", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Zoom In/Out</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.zoomInOut} onChange={(e) => handleControlChange("zoomInOut", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Current Location</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.currentLocation} onChange={(e) => handleControlChange("currentLocation", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Scale</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.scale} onChange={(e) => handleControlChange("scale", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Scale Line</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.scaleLine} onChange={(e) => handleControlChange("scaleLine", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Basemap</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.basemap} onChange={(e) => handleControlChange("basemap", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">GitHub Button</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.gitHubButton} onChange={(e) => handleControlChange("gitHubButton", e.target.checked)} />
          </label>
        </div>

        <div className="form-control">
          <label className="cursor-pointer label">
            <span className="label-text">Scale Selector</span>
            <input type="checkbox" className="checkbox" checked={settings.controls.scaleSelector} onChange={(e) => handleControlChange("scaleSelector", e.target.checked)} />
          </label>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;

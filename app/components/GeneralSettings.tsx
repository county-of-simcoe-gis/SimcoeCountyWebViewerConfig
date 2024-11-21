import React, { useState } from "react";

const GeneralSettings: React.FC = () => {
  const [settings, setSettings] = useState<GeneralSettingsType>({
    title: "",
    name: "",
    defaultZoom: 1,
    municipality: "",
    viewerMode: "",
    centerCoords: [0, 0],
    extent: [0, 0, 0, 0],
    feedback_contact: "",
    headerLogoImageName: "",
    showWhatsNewPopupOnStartup: false,
    disableRightClickMenu: false,
    controls: {
      rotate: false,
      fullScreen: false,
      zoomInOut: false,
      currentLocation: false,
      zoomExtent: false,
      scale: false,
      scaleLine: false,
      basemap: false,
      gitHubButton: false,
      scaleSelector: false,
    },
    rightClickMenuVisibility: {
      basic_mode: false,
      property_click: false,
      add_mymaps: false,
      save_map_extent: false,
      report_problem: false,
      identify: false,
      google_maps: false,
      more: false,
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-bold">General Settings</h2>
      <form>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Title</span>
          </label>
          <input type="text" name="title" value={settings.title} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Name</span>
          </label>
          <input type="text" name="name" value={settings.name} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Default Zoom</span>
          </label>
          <input type="number" name="defaultZoom" value={settings.defaultZoom} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Municipality</span>
          </label>
          <input type="text" name="municipality" value={settings.municipality} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Viewer Mode</span>
          </label>
          <input type="text" name="viewerMode" value={settings.viewerMode} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Center Coordinates</span>
          </label>
          <input type="text" name="centerCoords" value={settings.centerCoords.join(", ")} onChange={handleChange} className="input input-bordered" placeholder="e.g. 0, 0" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Extent</span>
          </label>
          <input type="text" name="extent" value={settings.extent.join(", ")} onChange={handleChange} className="input input-bordered" placeholder="e.g. 0, 0, 0, 0" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Feedback Contact</span>
          </label>
          <input type="text" name="feedback_contact" value={settings.feedback_contact} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Header Logo Image Name</span>
          </label>
          <input type="text" name="headerLogoImageName" value={settings.headerLogoImageName} onChange={handleChange} className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Disable Right Click Menu</span>
          </label>
          <input type="checkbox" name="disableRightClickMenu" checked={settings.disableRightClickMenu} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Show What's New Popup on Startup</span>
          </label>
          <input type="checkbox" name="showWhatsNewPopupOnStartup" checked={settings.showWhatsNewPopupOnStartup} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Rotate</span>
          </label>
          <input type="checkbox" name="controls.rotate" checked={settings.controls.rotate} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Full Screen</span>
          </label>
          <input type="checkbox" name="controls.fullScreen" checked={settings.controls.fullScreen} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Zoom In/Out</span>
          </label>
          <input type="checkbox" name="controls.zoomInOut" checked={settings.controls.zoomInOut} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Current Location</span>
          </label>
          <input type="checkbox" name="controls.currentLocation" checked={settings.controls.currentLocation} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Zoom Extent</span>
          </label>
          <input type="checkbox" name="controls.zoomExtent" checked={settings.controls.zoomExtent} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Scale</span>
          </label>
          <input type="checkbox" name="controls.scale" checked={settings.controls.scale} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Scale Line</span>
          </label>
          <input type="checkbox" name="controls.scaleLine" checked={settings.controls.scaleLine} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Basemap</span>
          </label>
          <input type="checkbox" name="controls.basemap" checked={settings.controls.basemap} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">GitHub Button</span>
          </label>
          <input type="checkbox" name="controls.gitHubButton" checked={settings.controls.gitHubButton} onChange={handleChange} className="checkbox" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text">Scale Selector</span>
          </label>
          <input type="checkbox" name="controls.scaleSelector" checked={settings.controls.scaleSelector} onChange={handleChange} className="checkbox" />
        </div>
        <button type="submit" className="btn btn-primary mt-4">
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default GeneralSettings;

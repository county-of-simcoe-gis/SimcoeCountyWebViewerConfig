import CollapsiblePanel from "@/components/CollapsiblePanel";
import MapComponent from "@/components/map/MapComponent";
import Tooltip from "@/components/Tooltip";
import URLInput from "@/components/URLInput";
import { GeneralSettingsType } from "@/interfaces/GeneralSettingsType";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { useModalStore } from "@/stores/modalStore";
import { useSettingsStore } from "@/stores/settingsStore";
import React, { useState } from "react";
import { FaMapMarkedAlt } from "react-icons/fa";
import RevertButton from "@/components/RevertButton";

const VIEWER_MODE_OPTIONS = ["basic", "advanced"] as const;
// OpenLayers max zoom
const MAX_MAP_ZOOM = 28;
// Imagery tile caches stop at zoom 20
const MAX_IMAGERY_ZOOM = 20;

type ControlKey =
  | "rotate"
  | "fullScreen"
  | "zoomInOut"
  | "currentLocation"
  | "followLocation"
  | "zoomExtent"
  | "scale"
  | "scaleLine"
  | "basemap"
  | "gitHubButton"
  | "scaleSelector"
  | "showGrid"
  | "extentHistory";

const GeneralSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const { setChildren, setIsOpen } = useModalStore();

  const validateSettings = (updatedSettings: GeneralSettingsType) => {
    const validationResult = generalSettingsSchema.safeParse(updatedSettings);
    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        errors[field] = issue.message;
      });
      setValidationErrors(errors);
      return false;
    }
    setValidationErrors({});
    return true;
  };

  const handleControlChange = (control: ControlKey, value: boolean) => {
    if (!settings) return;

    const updatedSettings = {
      ...settings,
      General: {
        ...settings.General,
        controls: {
          ...settings.General.controls,
          [control]: value,
        },
      },
    };

    if (validateSettings(updatedSettings.General)) {
      handleChange(updatedSettings);
    }
  };

  const handleLocalChange = (field: keyof GeneralSettingsType, value: string | number | boolean) => {
    if (!settings) return;

    const updatedSettings = {
      ...settings,
      General: {
        ...settings.General,
        [field]: value,
      },
    };

    // Always validate to show errors, but don't prevent updates
    const validationResult = generalSettingsSchema.safeParse(updatedSettings.General);
    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        errors[field] = issue.message;
      });
      setValidationErrors(errors);
    } else {
      setValidationErrors({});
    }

    // Always update the value
    handleChange(updatedSettings);
  };

  const handleBatchChange = (updates: GeneralSettingsType) => {
    const updatedSettings = {
      ...settings!,
      General: {
        ...settings?.General,
        ...updates,
      },
    };

    if (validateSettings(updatedSettings.General)) {
      handleChange(updatedSettings);
    }
  };

  const openMap = () => {
    setChildren(
      <MapComponent
        centerCoordinates={settings?.General.centerCoords}
        onUpdateView={(coordinates, defaultZoom) => {
          handleBatchChange({ centerCoords: coordinates, defaultZoom: defaultZoom });
        }}
        zoom={settings?.General.defaultZoom}
      />,
    );
    setIsOpen(true);
  };

  const renderFieldLabel = (fieldPath: string, label: string, tooltip?: string) => {
    return (
      <div className="flex items-center gap-2">
        <span className="label-text">{label}</span>
        {tooltip && <Tooltip text={tooltip} />}
        <RevertButton field={`General.${fieldPath}`} />
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Basic Information Section */}
      <CollapsiblePanel title="Basic Information" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="label">{renderFieldLabel("title", "Title", "Enter the title of the map")}</label>
            <input
              type="text"
              className={`input input-bordered ${validationErrors.title ? "input-error" : ""}`}
              value={settings?.General.title}
              onChange={(e) => handleLocalChange("title", e.target.value)}
              title="Enter the title"
              placeholder="Enter title"
            />
            {validationErrors.title && <span className="text-error text-sm mt-1">{validationErrors.title}</span>}
          </div>

          <URLInput
            label="Header Logo Image URL"
            value={settings?.General.headerLogoImageName || ""}
            onChange={(e) => handleLocalChange("headerLogoImageName", e.target.value)}
            error={validationErrors.headerLogoImageName}
            field="General.headerLogoImageName"
            tooltip="Enter the URL of the header logo image"
          />

          <URLInput
            label="Splash Logo Image URL"
            value={settings?.General.splashLogoImageName || ""}
            onChange={(e) => handleLocalChange("splashLogoImageName", e.target.value)}
            error={validationErrors.splashLogoImageName}
            field="General.splashLogoImageName"
            tooltip="Enter the URL of the splash logo image. Leave blank to use the header logo."
          />

          <div className="form-control">
            <label className="label" htmlFor="viewer-mode-select">
              {renderFieldLabel("viewerMode", "Viewer Mode", "Choose between basic and advanced viewing modes")}
            </label>
            <select
              id="viewer-mode-select"
              className={`select select-bordered w-full ${validationErrors.viewerMode ? "input-error" : ""}`}
              value={settings?.General.viewerMode}
              onChange={(e) => handleLocalChange("viewerMode", e.target.value as "basic" | "advanced")}
            >
              {VIEWER_MODE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
            {validationErrors.viewerMode && <span className="text-error text-sm mt-1">{validationErrors.viewerMode}</span>}
          </div>
        </div>
      </CollapsiblePanel>

      {/* Map Settings Section */}
      <CollapsiblePanel title="Map Settings" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <button className="btn btn-primary w-full sm:w-auto gap-2 hover:opacity-90 focus:ring-2" title="Set Default Map Location" onClick={openMap}>
            <FaMapMarkedAlt className="text-lg" />
            <span>Set Default Map Location</span>
          </button>

          <div className="form-control">
            <label className="label" htmlFor="max-zoom-range">
              {renderFieldLabel("maxZoom", "Max Zoom", "Maximum zoom level allowed in the map")}
              <span className="label-text-alt">{settings?.General.maxZoom ?? 20}</span>
            </label>
            <input
              id="max-zoom-range"
              type="range"
              min="1"
              max={MAX_MAP_ZOOM}
              value={settings?.General.maxZoom ?? 20}
              onChange={(e) => handleLocalChange("maxZoom", parseInt(e.target.value))}
              className="range range-primary"
              step="1"
              title="Max Zoom Level"
            />
            <div className="w-full flex justify-between text-xs px-2">
              {Array.from({ length: MAX_MAP_ZOOM }, (_, i) => (
                <span key={i} className="text-[6px] leading-none">
                  |
                </span>
              ))}
            </div>
            {(settings?.General.maxZoom ?? 20) > MAX_IMAGERY_ZOOM && <span className="text-warning text-sm mt-1">Zoom levels above {MAX_IMAGERY_ZOOM} are not supported by our imagery services</span>}
          </div>
        </div>
      </CollapsiblePanel>

      {/* Controls Section */}
      <CollapsiblePanel title="Controls" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div key={"controls.rotate"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.rotate`, "Rotate", "Enables map rotation control")}
                <input type="checkbox" className={`checkbox`} checked={settings?.General.controls?.rotate ?? false} onChange={(e) => handleControlChange("rotate" as ControlKey, e.target.checked)} />
              </label>
            </div>
            <div key={"controls.fullScreen"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.fullScreen`, "Full Screen", "Enables full screen control for the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.fullScreen ?? false}
                  onChange={(e) => handleControlChange("fullScreen" as ControlKey, e.target.checked)}
                />
              </label>
            </div>

            <div key={"controls.zoomInOut"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.zoomInOut`, "Zoom In/Out", "Enables zoom in/out controls on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.zoomInOut ?? false}
                  onChange={(e) => handleControlChange("zoomInOut" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
            <div key={"controls.extentHistory"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.extentHistory`, "Extent History", "Enables extent history control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.extentHistory ?? false}
                  onChange={(e) => handleControlChange("extentHistory" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
            <div key={"controls.currentLocation"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.currentLocation`, "Current Location", "Enables current location control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.currentLocation ?? false}
                  onChange={(e) => handleControlChange("currentLocation" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
            <div key={"controls.followLocation"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.followLocation`, "Follow Location", "Enables follow location control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.followLocation ?? false}
                  onChange={(e) => handleControlChange("followLocation" as ControlKey, e.target.checked)}
                />
              </label>
            </div>

            <div key={"controls.zoomExtent"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.zoomExtent`, "Zoom Extent", "Enables zoom to extent control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.zoomExtent ?? false}
                  onChange={(e) => handleControlChange("zoomExtent" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
            <div key={"controls.showGrid"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.showGrid`, "Show Grid", "Enables grid control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.showGrid ?? false}
                  onChange={(e) => handleControlChange("showGrid" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
            <div key={"controls.scale"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.scale`, "Scale", "Enables scale control on the map")}
                <input type="checkbox" className={`checkbox`} checked={settings?.General.controls?.scale ?? false} onChange={(e) => handleControlChange("scale" as ControlKey, e.target.checked)} />
              </label>
            </div>

            <div key={"controls.scaleLine"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.scaleLine`, "Scale Line", "Enables scale line control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.scaleLine ?? false}
                  onChange={(e) => handleControlChange("scaleLine" as ControlKey, e.target.checked)}
                />
              </label>
            </div>

            <div key={"controls.basemap"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.basemap`, "Basemap", "Enables basemap control on the map")}
                <input type="checkbox" className={`checkbox`} checked={settings?.General.controls?.basemap ?? false} onChange={(e) => handleControlChange("basemap" as ControlKey, e.target.checked)} />
              </label>
            </div>

            <div key={"controls.gitHubButton"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.gitHubButton`, "GitHub Button", "Enables GitHub button control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.gitHubButton ?? false}
                  onChange={(e) => handleControlChange("gitHubButton" as ControlKey, e.target.checked)}
                />
              </label>
            </div>

            <div key={"controls.scaleSelector"} className="form-control">
              <label className="cursor-pointer label  justify-start gap-2">
                {renderFieldLabel(`controls.scaleSelector`, "Scale Selector", "Enables scale selector control on the map")}
                <input
                  type="checkbox"
                  className={`checkbox`}
                  checked={settings?.General.controls?.scaleSelector ?? false}
                  onChange={(e) => handleControlChange("scaleSelector" as ControlKey, e.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Click Behavior Section */}
      <CollapsiblePanel title="Click Behaviour" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("leftClickIdentify", "Left Click Identify", "Enables left click identify control on the map")}
              <input type="checkbox" className={`checkbox`} checked={settings?.General.leftClickIdentify ?? false} onChange={(e) => handleLocalChange("leftClickIdentify", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("allowIdentifyExport", "Allow Identify Export", "Enables identify export control on the map")}
              <input type="checkbox" className={`checkbox`} checked={settings?.General.allowIdentifyExport ?? false} onChange={(e) => handleLocalChange("allowIdentifyExport", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("showFloatingMenuHeader", "Show Right Click Menu Header", "Enables right click menu header control on the map")}
              <input
                type="checkbox"
                className={`checkbox`}
                checked={settings?.General.showFloatingMenuHeader ?? false}
                onChange={(e) => handleLocalChange("showFloatingMenuHeader", e.target.checked)}
              />
            </label>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Startup Settings Section */}
      <CollapsiblePanel title="Startup Settings" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("showWhatsNewPopupOnStartup", "Show What's New Popup", "Enables what's new popup control on the map")}
              <input
                type="checkbox"
                className={`checkbox`}
                checked={settings?.General.showWhatsNewPopupOnStartup ?? false}
                onChange={(e) => handleLocalChange("showWhatsNewPopupOnStartup", e.target.checked)}
              />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("showTermsOnStartup", "Show Terms on Startup", "Enables terms on startup control on the map")}
              <input type="checkbox" className={`checkbox`} checked={settings?.General.showTermsOnStartup ?? true} onChange={(e) => handleLocalChange("showTermsOnStartup", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("showFeedbackMessageOnStartup", "Show Feedback Message on Startup", "Prompts for feedback 60 seconds after map loads.")}
              <input
                type="checkbox"
                className={`checkbox`}
                checked={settings?.General.showFeedbackMessageOnStartup ?? false}
                onChange={(e) => handleLocalChange("showFeedbackMessageOnStartup", e.target.checked)}
              />
            </label>
          </div>
        </div>
      </CollapsiblePanel>

      {/* URLs & External Links Section */}
      <CollapsiblePanel title="URLs & External Links" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="cursor-pointer label">
              {renderFieldLabel("showHelpButtonInsteadOfFeedback", "Show Help Button Instead of Feedback", "Enables help button instead of feedback control on the map")}
              <input
                type="checkbox"
                className={`checkbox`}
                checked={settings?.General.showHelpButtonInsteadOfFeedback ?? false}
                onChange={(e) => handleLocalChange("showHelpButtonInsteadOfFeedback", e.target.checked)}
              />
            </label>
          </div>

          <URLInput
            label="Help URL"
            value={settings?.General.helpUrl || ""}
            onChange={(e) => handleLocalChange("helpUrl", e.target.value)}
            error={validationErrors.helpUrl}
            field="General.helpUrl"
            tooltip="Enter the help URL"
          />

          <div className="form-control">
            <label className="label" htmlFor="feedback-contact">
              {renderFieldLabel("feedback_contact", "Feedback Contact", "Enter the feedback contact email")}
            </label>
            <input
              id="feedback-contact"
              type="email"
              className={`input input-bordered ${validationErrors.feedback_contact ? "input-error" : ""}`}
              value={settings?.General.feedback_contact || ""}
              onChange={(e) => handleLocalChange("feedback_contact", e.target.value)}
              title="Enter feedback contact email"
              placeholder="Enter feedback contact email"
            />
            {validationErrors.feedback_contact && <span className="text-error text-sm mt-1">{validationErrors.feedback_contact}</span>}
          </div>

          <URLInput
            label="Feedback URL"
            value={settings?.General.feedbackUrl || ""}
            onChange={(e) => handleLocalChange("feedbackUrl", e.target.value)}
            error={validationErrors.feedbackUrl}
            field="General.feedbackUrl"
            tooltip="Enter the feedback URL"
          />

          <URLInput
            label="What's New URL"
            value={settings?.General.whatsNewUrl || ""}
            onChange={(e) => handleLocalChange("whatsNewUrl", e.target.value)}
            error={validationErrors.whatsNewUrl}
            field="General.whatsNewUrl"
            tooltip="Enter the what's new URL"
          />

          <URLInput
            label="Terms URL"
            value={settings?.General.termsUrl || ""}
            onChange={(e) => handleLocalChange("termsUrl", e.target.value)}
            error={validationErrors.termsUrl}
            field="General.termsUrl"
            tooltip="Enter the terms URL"
          />
        </div>
      </CollapsiblePanel>
    </div>
  );
};

export default GeneralSettings;

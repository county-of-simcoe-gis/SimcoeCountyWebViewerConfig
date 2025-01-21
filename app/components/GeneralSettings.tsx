import React, { useEffect, useCallback, useState } from "react";
import { GeneralSettingsType } from "@/interfaces/GeneralSettingsType";
import { useModalStore } from "@/stores/modalStore";
import { useGlobalStore } from "@/stores/globalStore";
import { useSettingsStore } from "@/stores/settingsStore";
import MapComponent from "./map/MapComponent";
import { FaMapMarkedAlt } from "react-icons/fa";
import { useSession } from "next-auth/react";
import CollapsiblePanel from "./CollapsiblePanel";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";

const VIEWER_MODE_OPTIONS = ["basic", "advanced"] as const;

type ControlKey = "rotate" | "fullScreen" | "zoomInOut" | "currentLocation" | "zoomExtent" | "scale" | "scaleLine" | "basemap" | "gitHubButton" | "scaleSelector";

const GeneralSettings: React.FC = () => {
  const { settings, handleChange } = useSettingsStore();
  const { data: session } = useSession();
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const { setChildren, setIsOpen } = useModalStore();
  const { municipalities, fetchMunicipalities } = useGlobalStore();

  useEffect(() => {
    if (municipalities.length === 0) {
      fetchMunicipalities();
    } else {
      if (!settings?.General.municipality && session?.user?.locations?.length) {
        const userLocation = session.user.locations[0];
        const matchingMunicipality = municipalities.find((muni) => muni.name === userLocation);

        if (matchingMunicipality) {
          handleChange("municipality", matchingMunicipality.name);
        }
      }
    }
  }, [fetchMunicipalities, municipalities.length]);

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

  const handleLocalChange = (field: keyof GeneralSettingsType, value: GeneralSettingsType[keyof GeneralSettingsType]) => {
    const updatedSettings = {
      ...settings,
      General: {
        ...settings?.General,
        [field]: value,
      },
    };

    if (validateSettings(updatedSettings.General)) {
      handleChange(updatedSettings);
    }
  };

  const handleBatchChange = (updates: GeneralSettingsType) => {
    const updatedSettings = {
      ...settings,
      General: {
        ...settings?.General,
        ...updates,
      },
    };

    if (validateSettings(updatedSettings.General)) {
      handleChange(updatedSettings);
    }
  };

  const handleControlChange = (control: ControlKey, value: boolean) => {
    const updatedSettings = {
      ...settings,
      General: {
        ...settings?.General,
        controls: {
          ...settings?.General?.controls,
          [control]: value,
        },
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
      />
    );
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Basic Information Section */}
      <CollapsiblePanel title="Basic Information" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Title</span>
            </label>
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

          <div className="form-control">
            <label className="label" htmlFor="municipality-select">
              <span className="label-text">Municipality</span>
            </label>
            <select
              id="municipality-select"
              className={`select select-bordered w-full ${validationErrors.municipality ? "input-error" : ""}`}
              value={settings?.General.municipality}
              onChange={(e) => handleLocalChange("municipality", e.target.value)}
              title="Select a municipality"
            >
              <option value="">Select a municipality</option>
              {municipalities.map((muni) => (
                <option key={muni.name} value={muni.name}>
                  {muni.name}
                </option>
              ))}
            </select>
            {validationErrors.municipality && <span className="text-error text-sm mt-1">{validationErrors.municipality}</span>}
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Header Logo Image Name</span>
            </label>
            <input
              type="text"
              className={`input input-bordered ${validationErrors.headerLogoImageName ? "input-error" : ""}`}
              value={settings?.General.headerLogoImageName}
              onChange={(e) => handleLocalChange("headerLogoImageName", e.target.value)}
              title="Enter the header logo image name"
              placeholder="Header Logo Image Name"
            />
            {validationErrors.headerLogoImageName && <span className="text-error text-sm mt-1">{validationErrors.headerLogoImageName}</span>}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="viewer-mode-select">
              <span className="label-text">Viewer Mode</span>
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
              <span className="label-text">Max Zoom</span>
              <span className="label-text-alt">{settings?.General.maxZoom ?? 20}</span>
            </label>
            <input
              id="max-zoom-range"
              type="range"
              min="1"
              max="20"
              value={settings?.General.maxZoom ?? 20}
              onChange={(e) => handleLocalChange("maxZoom", parseInt(e.target.value))}
              className="range range-primary"
              step="1"
              title="Max Zoom Level"
            />
            <div className="w-full flex justify-between text-xs px-2">
              {Array.from({ length: 20 }, (_, i) => (
                <span key={i} className="text-[6px] leading-none">
                  |
                </span>
              ))}
            </div>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Controls Section */}
      <CollapsiblePanel title="Controls" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Rotate</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={settings?.General.controls?.rotate}
                  onChange={(e) => handleControlChange("rotate", e.target.checked)}
                  aria-label="Toggle rotate control"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Full Screen</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={settings?.General.controls?.fullScreen}
                  onChange={(e) => handleControlChange("fullScreen", e.target.checked)}
                  aria-label="Toggle full screen control"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Zoom In/Out</span>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={settings?.General.controls?.zoomInOut}
                  onChange={(e) => handleControlChange("zoomInOut", e.target.checked)}
                  aria-label="Toggle zoom in/out control"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Current Location</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.currentLocation} onChange={(e) => handleControlChange("currentLocation", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Zoom Extent</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.zoomExtent} onChange={(e) => handleControlChange("zoomExtent", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Scale</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.scale} onChange={(e) => handleControlChange("scale", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Scale Line</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.scaleLine} onChange={(e) => handleControlChange("scaleLine", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Basemap</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.basemap} onChange={(e) => handleControlChange("basemap", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">GitHub Button</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.gitHubButton} onChange={(e) => handleControlChange("gitHubButton", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Scale Selector</span>
                <input type="checkbox" className="checkbox" checked={settings?.General.controls?.scaleSelector} onChange={(e) => handleControlChange("scaleSelector", e.target.checked)} />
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
              <span className="label-text">Left Click Identify</span>
              <input type="checkbox" className="checkbox" checked={settings?.General.leftClickIdentify} onChange={(e) => handleLocalChange("leftClickIdentify", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Allow Identity Export</span>
              <input type="checkbox" className="checkbox" checked={settings?.General.allowIdentityExport} onChange={(e) => handleLocalChange("allowIdentityExport", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Show Floating Menu Header</span>
              <input type="checkbox" className="checkbox" checked={settings?.General.showFloatingMenuHeader} onChange={(e) => handleLocalChange("showFloatingMenuHeader", e.target.checked)} />
            </label>
          </div>
        </div>
      </CollapsiblePanel>

      {/* Startup Settings Section */}
      <CollapsiblePanel title="Startup Settings" defaultOpen={true}>
        <div className="space-y-4 pt-4">
          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Show What&apos;s New Popup</span>
              <input type="checkbox" className="checkbox" checked={settings?.General.showWhatsNewPopupOnStartup} onChange={(e) => handleLocalChange("showWhatsNewPopupOnStartup", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Show Terms on Startup</span>
              <input type="checkbox" className="checkbox" checked={settings?.General.showTermsOnStartup} onChange={(e) => handleLocalChange("showTermsOnStartup", e.target.checked)} />
            </label>
          </div>

          <div className="form-control">
            <label className="cursor-pointer label">
              <span className="label-text">Show Feedback Message on Startup</span>
              <input
                type="checkbox"
                className="checkbox"
                checked={settings?.General.showFeedbackMessageOnStartup}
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
              <span className="label-text">Show Help Button Instead of Feedback</span>
              <input
                type="checkbox"
                className="checkbox"
                checked={settings?.General.showHelpButtonInsteadOfFeedback}
                onChange={(e) => handleLocalChange("showHelpButtonInsteadOfFeedback", e.target.checked)}
              />
            </label>
          </div>

          <div className="form-control">
            <label className="label" htmlFor="help-url">
              <span className="label-text">Help URL</span>
            </label>
            <input
              id="help-url"
              type="url"
              className={`input input-bordered ${validationErrors.helpUrl ? "input-error" : ""}`}
              value={settings?.General.helpUrl}
              onChange={(e) => handleLocalChange("helpUrl", e.target.value)}
              title="Enter the help URL"
              placeholder="Enter help URL"
            />
            {validationErrors.helpUrl && <span className="text-error text-sm mt-1">{validationErrors.helpUrl}</span>}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="feedback-contact">
              <span className="label-text">Feedback Contact</span>
            </label>
            <input
              id="feedback-contact"
              type="email"
              className={`input input-bordered ${validationErrors.feedback_contact ? "input-error" : ""}`}
              value={settings?.General.feedback_contact}
              onChange={(e) => handleLocalChange("feedback_contact", e.target.value)}
              title="Enter feedback contact email"
              placeholder="Enter feedback contact email"
            />
            {validationErrors.feedback_contact && <span className="text-error text-sm mt-1">{validationErrors.feedback_contact}</span>}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="feedback-url">
              <span className="label-text">Feedback URL</span>
            </label>
            <input
              id="feedback-url"
              type="url"
              className={`input input-bordered ${validationErrors.feedbackUrl ? "input-error" : ""}`}
              value={settings?.General.feedbackUrl}
              onChange={(e) => handleLocalChange("feedbackUrl", e.target.value)}
              title="Enter feedback URL"
              placeholder="Enter feedback URL"
            />
            {validationErrors.feedbackUrl && <span className="text-error text-sm mt-1">{validationErrors.feedbackUrl}</span>}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="whats-new-url">
              <span className="label-text">What&apos;s New URL</span>
            </label>
            <input
              id="whats-new-url"
              type="url"
              className={`input input-bordered ${validationErrors.whatsNewUrl ? "input-error" : ""}`}
              value={settings?.General.whatsNewUrl}
              onChange={(e) => handleLocalChange("whatsNewUrl", e.target.value)}
              title="Enter What's New URL"
              placeholder="Enter What's New URL"
            />
            {validationErrors.whatsNewUrl && <span className="text-error text-sm mt-1">{validationErrors.whatsNewUrl}</span>}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="terms-url">
              <span className="label-text">Terms URL</span>
            </label>
            <input
              id="terms-url"
              type="url"
              className={`input input-bordered ${validationErrors.termsUrl ? "input-error" : ""}`}
              value={settings?.General.termsUrl}
              onChange={(e) => handleLocalChange("termsUrl", e.target.value)}
              title="Enter Terms URL"
              placeholder="Enter Terms URL"
            />
            {validationErrors.termsUrl && <span className="text-error text-sm mt-1">{validationErrors.termsUrl}</span>}
          </div>
        </div>
      </CollapsiblePanel>
    </div>
  );
};

export default GeneralSettings;

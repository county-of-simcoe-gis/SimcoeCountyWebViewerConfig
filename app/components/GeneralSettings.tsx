import React, { useEffect, useState } from "react";
import { GeneralSettingsType } from "@/interfaces/GeneralSettingsType";
import { useModalStore } from "@/stores/modalStore";
import MapComponent from "./map/MapComponent";
import { FaMapMarkedAlt } from "react-icons/fa";
import { useSession } from "next-auth/react";
const VIEWER_MODE_OPTIONS = ["basic", "advanced"] as const;
const URL_REGEX = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;

interface GeneralSettingsProps {
  settings: GeneralSettingsType;
  onUpdate: (updatedSettings: GeneralSettingsType) => void;
}

interface Municipality {
  name: string;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({ settings, onUpdate }) => {
  const { setChildren, setIsOpen } = useModalStore();
  const { data: session } = useSession();
  const [urlErrors, setUrlErrors] = useState<Record<string, string>>({});
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);

  useEffect(() => {
    const fetchMunicipalities = async () => {
      try {
        const response = await fetch("/api/municipalities");
        if (response.ok) {
          const data = await response.json();
          setMunicipalities(data);

          if (!settings.municipality && session?.user?.locations?.length) {
            const userLocation = session.user.locations[0];
            const matchingMunicipality = data.find((muni: Municipality) => muni.name === userLocation);

            if (matchingMunicipality) {
              handleChange("municipality", matchingMunicipality.name);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching municipalities:", error);
      }
    };

    fetchMunicipalities();
  }, [session, settings.municipality, onUpdate]);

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

  const validateUrl = (url: string, field: string) => {
    if (!url) {
      setUrlErrors((prev) => ({ ...prev, [field]: "" }));
      return true;
    }

    // Check if URL starts with http:// or https://
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      setUrlErrors((prev) => ({
        ...prev,
        [field]: "URL must start with http:// or https://",
      }));
      return false;
    }

    const isValid = URL_REGEX.test(url);
    setUrlErrors((prev) => ({
      ...prev,
      [field]: isValid ? "" : "Please enter a valid URL",
    }));
    return isValid;
  };

  const handleUrlChange = (field: keyof GeneralSettingsType, value: string) => {
    // If user is typing a URL without protocol, automatically add https://
    let processedValue = value;
    if (value && !value.startsWith("http://") && !value.startsWith("https://")) {
      // Only add https:// if they've started typing something and it's not already a protocol
      if (value.includes(".") && !value.startsWith("https://")) {
        processedValue = `https://${value}`;
      }
    }

    handleChange(field, processedValue);
    validateUrl(processedValue, field);
  };

  const openMap = () => {
    setChildren(
      <MapComponent
        centerCoordinates={settings.centerCoords}
        onUpdateView={(coordinates, defaultZoom) => {
          handleBatchChange({ centerCoords: coordinates, defaultZoom: defaultZoom });
        }}
        zoom={settings.defaultZoom}
      />
    );
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Basic Information Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Basic Information</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Title</span>
              </label>
              <input type="text" className="input input-bordered" value={settings.title} onChange={(e) => handleChange("title", e.target.value)} />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Municipality</span>
              </label>
              <select className="select select-bordered w-full" value={settings.municipality} onChange={(e) => handleChange("municipality", e.target.value)}>
                <option value="">Select a municipality</option>
                {municipalities.map((muni) => (
                  <option key={muni.name} value={muni.name}>
                    {muni.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Header Logo Image Name</span>
              </label>
              <input type="text" className="input input-bordered" value={settings.headerLogoImageName} onChange={(e) => handleChange("headerLogoImageName", e.target.value)} />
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
          </div>
        </div>
      </div>

      {/* Map Settings Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Map Settings</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <button className="btn btn-primary w-full sm:w-auto gap-2 hover:opacity-90 focus:ring-2" title="Set Default Map Location" onClick={openMap}>
              <FaMapMarkedAlt className="text-lg" />
              <span>Set Default Map Location</span>
            </button>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Max Zoom</span>
                <span className="label-text-alt">{settings.maxZoom ?? 20}</span>
              </label>
              <input type="range" min="1" max="20" value={settings.maxZoom ?? 20} onChange={(e) => handleChange("maxZoom", parseInt(e.target.value))} className="range range-primary" step="1" />
              <div className="w-full flex justify-between text-xs px-2">
                {Array.from({ length: 20 }, (_, i) => (
                  <span key={i} className="text-[6px] leading-none">
                    |
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Controls</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Rotate</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.rotate} onChange={(e) => handleControlChange("rotate", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Full Screen</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.fullScreen} onChange={(e) => handleControlChange("fullScreen", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Zoom In/Out</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.zoomInOut} onChange={(e) => handleControlChange("zoomInOut", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Current Location</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.currentLocation} onChange={(e) => handleControlChange("currentLocation", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Zoom Extent</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.zoomExtent} onChange={(e) => handleControlChange("zoomExtent", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Scale</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.scale} onChange={(e) => handleControlChange("scale", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Scale Line</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.scaleLine} onChange={(e) => handleControlChange("scaleLine", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Basemap</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.basemap} onChange={(e) => handleControlChange("basemap", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">GitHub Button</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.gitHubButton} onChange={(e) => handleControlChange("gitHubButton", e.target.checked)} />
                </label>
              </div>

              <div className="form-control">
                <label className="cursor-pointer label">
                  <span className="label-text">Scale Selector</span>
                  <input type="checkbox" className="checkbox" checked={settings.controls?.scaleSelector} onChange={(e) => handleControlChange("scaleSelector", e.target.checked)} />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Click Behavior Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Click Behavior</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Left Click Identify</span>
                <input type="checkbox" className="checkbox" checked={settings.leftClickIdentify} onChange={(e) => handleChange("leftClickIdentify", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Allow Identity Export</span>
                <input type="checkbox" className="checkbox" checked={settings.allowIdentityExport} onChange={(e) => handleChange("allowIdentityExport", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Show Floating Menu Header</span>
                <input type="checkbox" className="checkbox" checked={settings.showFloatingMenuHeader} onChange={(e) => handleChange("showFloatingMenuHeader", e.target.checked)} />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Startup Settings Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">Startup Settings</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Show What's New Popup</span>
                <input type="checkbox" className="checkbox" checked={settings.showWhatsNewPopupOnStartup} onChange={(e) => handleChange("showWhatsNewPopupOnStartup", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Show Terms on Startup</span>
                <input type="checkbox" className="checkbox" checked={settings.showTermsOnStartup} onChange={(e) => handleChange("showTermsOnStartup", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Show Feedback Message on Startup</span>
                <input type="checkbox" className="checkbox" checked={settings.showFeedbackMessageOnStartup} onChange={(e) => handleChange("showFeedbackMessageOnStartup", e.target.checked)} />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* URLs & External Links Section */}
      <div className="collapse collapse-arrow bg-base-200">
        <input type="checkbox" defaultChecked />
        <div className="collapse-title text-xl font-medium">URLs & External Links</div>
        <div className="collapse-content">
          <div className="space-y-4 pt-4">
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Show Help Button Instead of Feedback</span>
                <input type="checkbox" className="checkbox" checked={settings.showHelpButtonInsteadOfFeedback} onChange={(e) => handleChange("showHelpButtonInsteadOfFeedback", e.target.checked)} />
              </label>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Help URL</span>
              </label>
              <input type="url" className={`input input-bordered ${urlErrors.helpUrl ? "input-error" : ""}`} value={settings.helpUrl} onChange={(e) => handleUrlChange("helpUrl", e.target.value)} />
              {urlErrors.helpUrl && <span className="text-error text-sm mt-1">{urlErrors.helpUrl}</span>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Feedback Contact</span>
              </label>
              <input type="text" className="input input-bordered" value={settings.feedback_contact} onChange={(e) => handleChange("feedback_contact", e.target.value)} />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Feedback URL</span>
              </label>
              <input
                type="url"
                className={`input input-bordered ${urlErrors.feedbackUrl ? "input-error" : ""}`}
                value={settings.feedbackUrl}
                onChange={(e) => handleUrlChange("feedbackUrl", e.target.value)}
              />
              {urlErrors.feedbackUrl && <span className="text-error text-sm mt-1">{urlErrors.feedbackUrl}</span>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">What's New URL</span>
              </label>
              <input
                type="url"
                className={`input input-bordered ${urlErrors.whatsNewUrl ? "input-error" : ""}`}
                value={settings.whatsNewUrl}
                onChange={(e) => handleUrlChange("whatsNewUrl", e.target.value)}
              />
              {urlErrors.whatsNewUrl && <span className="text-error text-sm mt-1">{urlErrors.whatsNewUrl}</span>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Terms URL</span>
              </label>
              <input type="url" className={`input input-bordered ${urlErrors.termsUrl ? "input-error" : ""}`} value={settings.termsUrl} onChange={(e) => handleUrlChange("termsUrl", e.target.value)} />
              {urlErrors.termsUrl && <span className="text-error text-sm mt-1">{urlErrors.termsUrl}</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;

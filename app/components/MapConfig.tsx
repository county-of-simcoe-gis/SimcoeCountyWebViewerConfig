import React, { useEffect, useState, useCallback } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";
import { FaLock, FaEllipsisV } from "react-icons/fa";
import { useModalStore } from "@/stores/modalStore";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";
import { useSession } from "next-auth/react";
import AdvancedSettingsModal from "./AdvancedSettingsModal";

interface MapConfigProps {
  mapConfig: MapConfigType;
}

// Custom hook for navigation protection
function useNavigationProtection(isProtectionEnabled: boolean, onNavigationAttempt: () => Promise<boolean>) {
  // Handle browser navigation events
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isProtectionEnabled) {
        // Standard way to trigger the browser's confirmation dialog
        event.preventDefault();
        event.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isProtectionEnabled]);

  // Handle Next.js navigation
  useEffect(() => {
    if (!isProtectionEnabled) return;

    // This intercepts all link clicks in the document
    const handleLinkClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");

      // Skip external links, download links, or target="_blank" links
      if (!anchor || !anchor.href || !anchor.href.startsWith(window.location.origin) || anchor.hasAttribute("download") || anchor.target === "_blank") {
        return;
      }

      // Prevent default navigation temporarily
      e.preventDefault();
      e.stopPropagation();

      // Ask if user wants to navigate
      const shouldNavigate = await onNavigationAttempt();

      // If user confirms navigation, continue
      if (shouldNavigate) {
        window.location.href = anchor.href;
      }
    };

    document.addEventListener("click", handleLinkClick, { capture: true });

    return () => {
      document.removeEventListener("click", handleLinkClick, { capture: true });
    };
  }, [isProtectionEnabled, onNavigationAttempt]);

  // Handle popstate (back/forward buttons)
  useEffect(() => {
    if (!isProtectionEnabled) return;

    // Store current location
    const currentPath = window.location.pathname;

    const handlePopState = async () => {
      // Prevent immediate navigation
      window.history.pushState(null, "", currentPath);

      // Ask if user wants to navigate
      const shouldNavigate = await onNavigationAttempt();

      // If user confirms navigation, allow it to happen
      if (shouldNavigate) {
        window.history.back();
      }
    };

    window.addEventListener("popstate", handlePopState);

    // Push a new history state to enable back button triggering
    window.history.pushState(null, "", currentPath);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isProtectionEnabled, onNavigationAttempt]);
}

const MapConfig: React.FC<MapConfigProps> = ({ mapConfig: initialConfig }) => {
  const { mapConfig, setMapConfig, selectedVersion, saveVersion, publishVersion, hasChanges, settings } = useSettingsStore();
  const { setIsOpen, setChildren } = useModalStore();
  const { data: session } = useSession();
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!mapConfig && initialConfig) {
      setMapConfig(initialConfig);
    }
  }, [mapConfig, initialConfig, setMapConfig]);

  // Check if user is admin using session
  useEffect(() => {
    const checkAdminStatus = () => {
      const userRoles = session?.user?.roles || [];
      setIsAdmin(userRoles.includes("admin"));
    };

    checkAdminStatus();
  }, [session]);

  const validateAllSettings = () => {
    if (!settings) return false;

    // Validate each settings section
    const generalValidation = generalSettingsSchema.safeParse(settings.General);
    const searchValidation = searchSettingsSchema.safeParse(settings.Search);

    if (!generalValidation.success || !searchValidation.success) {
      const errors: string[] = [];

      if (!generalValidation.success) {
        errors.push(
          ...generalValidation.error.issues.map((issue) => {
            const fieldPath = issue.path.join(" > ");
            return `General > ${fieldPath}: ${issue.message}`;
          })
        );
      }

      if (!searchValidation.success) {
        errors.push(
          ...searchValidation.error.issues.map((issue) => {
            const fieldPath = issue.path.join(" > ");
            return `Search > ${fieldPath}: ${issue.message}`;
          })
        );
      }

      // Show validation errors in modal with improved formatting
      setChildren(
        <div>
          <h3 className="font-bold text-lg">Validation Errors</h3>
          <div className="py-4">
            <p>Please fix the following errors before saving:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {errors.map((error, index) => (
                <li key={index} className="text-error">
                  {error}
                </li>
              ))}
            </ul>
          </div>
          <div className="modal-action">
            <button className="btn" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
        </div>
      );
      setIsOpen(true);
      return false;
    }

    return true;
  };

  const handleSaveDraft = async () => {
    // Validate all settings before saving
    if (!validateAllSettings()) return;

    saveVersion();
  };



  const handlePublish = async () => {
    if (selectedVersion?.id) publishVersion(selectedVersion.id);
  };

  const handlePreview = () => {
    if (!mapConfig) return;
    const baseUrl = `${
      mapConfig.is_secured ? process.env.NEXT_PUBLIC_MAP_URL_SECURE || "https://giswebdev.simcoe.ca/secure" : process.env.NEXT_PUBLIC_MAP_URL_UNSECURE || "https://giswebdev.simcoe.ca"
    }`;
    const versionParam = selectedVersion && !selectedVersion.active ? `&MAP_VERSION=${selectedVersion.id}` : "";
    window.open(`${baseUrl}?MAP_ID=${mapConfig.map_name}${versionParam}`, "_blank");
  };

  const handleOpenAdvancedSettings = () => {
    setShowAdvancedSettings(true);
  };

  const handleAdvancedSettingsSave = (updatedConfig: MapConfigType) => {
    setMapConfig(updatedConfig);
    setShowAdvancedSettings(false);
  };

  const handleAdvancedSettingsClose = () => {
    setShowAdvancedSettings(false);
  };

  // Navigation confirmation function
  const confirmNavigation = useCallback(async (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!hasChanges()) {
        resolve(true);
        return;
      }

      setChildren(
        <div>
          <h3 className="font-bold text-lg">Unsaved Changes</h3>
          <p className="py-4">You have unsaved changes. Are you sure you want to leave this page?</p>
          <div className="modal-action">
            <button
              className="btn btn-error"
              onClick={() => {
                setIsOpen(false);
                resolve(false); // Cancel navigation
              }}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setIsOpen(false);
                resolve(true); // Confirm navigation
              }}
            >
              Leave Page
            </button>
          </div>
        </div>
      );

      setIsOpen(true);
    });
  }, [hasChanges, setChildren, setIsOpen]);

  // Use our navigation protection hook
  useNavigationProtection(hasChanges(), confirmNavigation);

  if (!mapConfig) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 bg-base-200">
      {/* Map Header with Name and Advanced Settings Button */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          
          <h1 className="text-xl font-bold">
            {mapConfig.map_name}
            {mapConfig.is_secured && <FaLock className="ml-2 inline" title="This map requires user authentication" />}
                                {/* Variation 1: Outlined button with text and icon */}
          
          
          </h1>
        </div>
        <button
            onClick={handleOpenAdvancedSettings}
            className="btn btn-accent btn-sm ml-2"
            title="Access Control"
          >
            <FaEllipsisV />
            Access Control
          </button>
      </div>

      {/* Read-only Map Information */}
      <div className="bg-card text-card-foreground rounded-lg shadow-sm mb-4">
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">
                <span className="label-text font-semibold">Access Level</span>
              </label>
              <div className="flex items-center gap-2">
                <span className={`badge ${mapConfig.is_secured ? 'badge-warning' : 'badge-success'}`}>
                  {mapConfig.is_secured ? 'Authentication Required' : 'Public Access'}
                </span>
              </div>
            </div>

            {mapConfig.description && (
              <div>
                <label className="label">
                  <span className="label-text font-semibold">Description</span>
                </label>
                <p className="text-sm text-base-content/70">{mapConfig.description}</p>
              </div>
            )}

            <div>
              <label className="label">
                <span className="label-text font-semibold">Audience</span>
              </label>
              <div className="flex flex-wrap gap-1">
                {!mapConfig.is_secured ? (
                  <span className="badge badge-success badge-sm">
                    Public
                  </span>
                ) : mapConfig.allowed_roles ? (
                  mapConfig.allowed_roles.split(',').map((role, index) => (
                    <span key={index} className="badge badge-primary badge-sm">
                      {role.trim()}
                    </span>
                  ))
                ) : (
                  <span className="badge badge-warning badge-sm">
                    No roles assigned
                  </span>
                )}
              </div>
            </div>

            {isAdmin && mapConfig.editor_roles && (
              <div>
                <label className="label">
                  <span className="label-text font-semibold">Editors</span>
                </label>
                <div className="flex flex-wrap gap-1">
                  {mapConfig.editor_roles.split(',').map((role, index) => (
                    <span key={index} className="badge badge-secondary badge-sm">
                      {role.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2 mt-4">
        <div className={!hasChanges() ? "tooltip tooltip-primary" : ""} data-tip={!hasChanges() ? "No changes to save" : ""}>
          <button className="btn btn-primary" onClick={handleSaveDraft} disabled={!hasChanges()}>
            Save Draft
          </button>
        </div>

        <div
          className={selectedVersion?.id === null || selectedVersion?.active || hasChanges() ? "tooltip tooltip-success" : ""}
          data-tip={
            selectedVersion?.active ? "This version is already published" : selectedVersion?.id === null ? "Save changes before publishing" : hasChanges() ? "Save changes before publishing" : ""
          }
        >
          <button className="btn btn-success" onClick={handlePublish} disabled={selectedVersion?.id === null || selectedVersion?.active || hasChanges()}>
            Publish
          </button>
        </div>

        <div
          className={hasChanges() || !selectedVersion?.id ? "tooltip tooltip-info" : ""}
          data-tip={hasChanges() ? "Save changes before previewing" : !selectedVersion?.id ? "No version to preview" : ""}
        >
          <button className="btn btn-info" onClick={handlePreview} disabled={hasChanges() || !selectedVersion?.id}>
            Preview
          </button>
        </div>
      </div>

      
      {selectedVersion && (
        <div className="mt-2">
          <span className="font-bold">Selected Version:</span> {selectedVersion.version}
        </div>
      )}
      {isAdmin && <DebugView />}
      {/* Advanced Settings Modal */}
      {showAdvancedSettings && (
        <div className="modal modal-open overflow-visible">
          <div className="modal-box max-w-none w-fit overflow-visible">
            <AdvancedSettingsModal
              mapConfig={mapConfig}
              onClose={handleAdvancedSettingsClose}
              onSave={handleAdvancedSettingsSave}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MapConfig;

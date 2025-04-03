import React, { useEffect, useState, useCallback } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import DebugView from "./DebugView";
import { FaLock, FaPencilAlt, FaSave } from "react-icons/fa";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { useModalStore } from "@/stores/modalStore";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";
import CollapsiblePanel from "./CollapsiblePanel";
import { useSession } from "next-auth/react";
import RoleSelector from "./RoleSelector";
import Tooltip from "./Tooltip";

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
  const { mapConfig, setMapConfig, selectedVersion, saveVersion, deleteMap, publishVersion, hasChanges, settings } = useSettingsStore();
  const validateMapName = useSettingsStore((state) => state.validateMapName);
  const { setIsOpen, setChildren } = useModalStore();
  const { data: session } = useSession();
  const [nameError, setNameError] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [localMapName, setLocalMapName] = useState("");
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [originalValues, setOriginalValues] = useState<{
    map_name: string;
    is_secured: boolean;
    allowed_roles: string;
    editor_roles: string;
    description: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!mapConfig && initialConfig) {
      setMapConfig(initialConfig);
      setLocalMapName(initialConfig.map_name);
    } else if (mapConfig) {
      setLocalMapName(mapConfig.map_name);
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

  // Fetch available roles
  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoadingRoles(true);
      try {
        const response = await axiosInstance.get("/auth/roles");
        if (response.status === 200 && Array.isArray(response.data.locations)) {
          setAvailableRoles(response.data?.locations);
        }
      } catch (error) {
        console.error("Error fetching roles:", error);
      } finally {
        setIsLoadingRoles(false);
      }
    };

    fetchRoles();
  }, []);

  const handleNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value.toLowerCase();
    setLocalMapName(newName);
    const { isValid, error } = await validateMapName(newName);
    if (!isValid) {
      setNameError(error || "Invalid map name.");
    } else {
      setNameError("");
    }
  };

  const handleRenameConfirm = async () => {
    if (nameError || !mapConfig) return;

    // Only show warning if map name has changed
    if (localMapName !== mapConfig.map_name) {
      const baseUrl = `${
        mapConfig.is_secured ? process.env.NEXT_PUBLIC_MAP_URL_SECURE || "https://giswebdev.simcoe.ca/secure" : process.env.NEXT_PUBLIC_MAP_URL_UNSECURE || "https://giswebdev.simcoe.ca"
      }`;
      const versionParam = selectedVersion && !selectedVersion.active ? `&MAP_VERSION=${selectedVersion.id}` : "";
      const previewUrl = `${baseUrl}?MAP_ID=${localMapName}${versionParam}`;

      const WarningContent = (
        <div>
          <h3 className="font-bold text-lg">Warning: URL Change</h3>
          <p className="py-4">
            You are about to change the map name from:
            <br />
            <span className="font-mono text-sm break-all text-warning">{mapConfig.map_name}</span>
            <br />
            to:
            <br />
            <span className="font-mono text-sm break-all text-success">{localMapName}</span>
            <br />
            <br />
            This will immediately update the map URL to:
            <br />
            <span className="font-mono text-sm break-all">{previewUrl}</span>
            <br />
            <br />
            Are you sure you want to continue?
          </p>
          <div className="modal-action">
            <button className="btn btn-error" onClick={() => setIsOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSaveConfirmed}>
              Save Changes
            </button>
          </div>
        </div>
      );

      setChildren(WarningContent);
      setIsOpen(true);
    } else {
      // If name hasn't changed, save directly
      handleSaveConfirmed();
    }
  };

  const handleEditStart = () => {
    setIsEditing(true);
    setOriginalValues({
      map_name: mapConfig?.map_name || "",
      is_secured: mapConfig?.is_secured || false,
      allowed_roles: mapConfig?.allowed_roles || "",
      editor_roles: mapConfig?.editor_roles || "",
      description: mapConfig?.description || "",
    });
  };

  const handleAllowedRolesChange = (roles: string) => {
    if (!mapConfig) return;
    if (!isEditing) setIsEditing(true);
    setMapConfig({
      ...mapConfig,
      allowed_roles: roles,
    });
  };

  const handleEditorRolesChange = (roles: string) => {
    if (!mapConfig) return;
    if (!isEditing) setIsEditing(true);
    setMapConfig({
      ...mapConfig,
      editor_roles: roles,
    });
  };

  const handleSaveConfirmed = async () => {
    if (!mapConfig) return;

    // Update config with all security-related fields
    const updatedConfig = {
      ...mapConfig,
      map_name: localMapName,
      is_secured: mapConfig.is_secured,
      allowed_roles: mapConfig.allowed_roles,
      editor_roles: mapConfig.editor_roles,
      description: mapConfig.description,
    };

    try {
      const response = await axiosInstance.put(`/map/${mapConfig.id}`, updatedConfig);

      if (response.status !== 200) throw new Error("Failed to update map name");

      setMapConfig(updatedConfig);
      setIsEditing(false);
      setIsOpen(false);
    } catch (error) {
      console.error("Error updating map name:", error);
    }
  };

  const handleCancelEdit = () => {
    if (!mapConfig || !originalValues) return;

    // Restore all original values
    setLocalMapName(originalValues.map_name);
    setMapConfig({
      ...mapConfig,
      map_name: originalValues.map_name,
      is_secured: originalValues.is_secured,
      allowed_roles: originalValues.allowed_roles,
      editor_roles: originalValues.editor_roles,
      description: originalValues.description,
    });

    setIsEditing(false);
    setNameError("");
    setOriginalValues(null);
  };

  // Handle toggle for is_secured
  const handleSecurityToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!mapConfig) return;
    if (!isEditing) {
      setIsEditing(true);
      setOriginalValues({
        map_name: mapConfig.map_name || "",
        is_secured: mapConfig.is_secured,
        allowed_roles: mapConfig.allowed_roles || "",
        editor_roles: mapConfig.editor_roles || "",
        description: mapConfig.description || "",
      });
    }
    setMapConfig({
      ...mapConfig,
      is_secured: !e.target.checked,
    });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!mapConfig) return;
    if (!isEditing) setIsEditing(true);
    setOriginalValues({
      map_name: mapConfig.map_name || "",
      is_secured: mapConfig.is_secured,
      allowed_roles: mapConfig.allowed_roles || "",
      editor_roles: mapConfig.editor_roles || "",
      description: mapConfig.description || "",
    });
    setMapConfig({
      ...mapConfig,
      description: e.target.value,
    });
  };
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
    if (nameError) return;

    // Validate all settings before saving
    if (!validateAllSettings()) return;

    saveVersion();
  };

  const handleDeleteMap = async () => {
    const success = await deleteMap();
    if (success) {
      router.push("/");
    }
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

  // Navigation confirmation function
  const confirmNavigation = useCallback(async (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!isEditing) {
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
  }, [isEditing, setChildren, setIsOpen]);

  // Use our navigation protection hook
  useNavigationProtection(isEditing, confirmNavigation);

  if (!mapConfig) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 bg-base-200">
      <div className="form-control">
        <label className="label">
          <span className="label-text flex items-center gap-2">
            Map Name {mapConfig.is_secured && <FaLock className="ml-2 inline" title="This map requires user authentication" />}
            <Tooltip text="This is the unique identifier for your map that will appear in the URL" />
          </span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            className="input input-bordered flex-grow"
            value={localMapName}
            onChange={(e) => {
              if (!isEditing) {
                setIsEditing(true);
              }
              handleNameChange(e);
            }}
            placeholder="Enter name"
            readOnly={!isEditing}
          />
          {isEditing ? (
            <>
              <button className="btn btn-primary btn-square" onClick={handleRenameConfirm} disabled={!!nameError} title="Save changes">
                <FaSave />
              </button>
              <button className="btn btn-ghost btn-square" onClick={handleCancelEdit} title="Cancel changes">
                ✕
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-square" onClick={handleEditStart} title="Edit map settings">
              <FaPencilAlt />
            </button>
          )}
        </div>
        {nameError && <p className="text-red-500 mt-1">{nameError}</p>}
      </div>

      <div className="bg-white rounded-lg shadow-sm mt-4">
        <CollapsiblePanel title={"Advanced Configuration"} defaultOpen={false}>
          <div className="p-4">
            <div className="form-control mb-4">
              <label className="label cursor-pointer">
                <span className="label-text flex items-center gap-2">
                  Publically accessible
                  <Tooltip text="When disabled, the map will require authentication and only be accessible to users with specific roles" />
                </span>
                <input type="checkbox" className="toggle toggle-primary" checked={!mapConfig.is_secured} onChange={handleSecurityToggle} />
              </label>
            </div>
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Description</span>
                <Tooltip text="This is a description of the map that will appear in the map list" />
              </label>
              <textarea className="textarea textarea-bordered" value={mapConfig.description || ""} onChange={handleDescriptionChange} />
            </div>
            {isAdmin && (
              <>
                <RoleSelector
                  roles={mapConfig.allowed_roles || ""}
                  onRolesChange={handleAllowedRolesChange}
                  availableRoles={availableRoles}
                  isLoading={isLoadingRoles}
                  isAdmin={isAdmin}
                  isEditing={isEditing}
                  badgeColor="primary"
                  label="Allowed Roles"
                  tooltip="Specify which user roles can access this map when it requires authentication"
                  setIsEditing={() => {
                    if (!isEditing) setIsEditing(true);
                  }}
                />

                <RoleSelector
                  roles={mapConfig.editor_roles || ""}
                  onRolesChange={handleEditorRolesChange}
                  availableRoles={availableRoles}
                  isLoading={isLoadingRoles}
                  isAdmin={isAdmin}
                  isEditing={isEditing}
                  badgeColor="secondary"
                  label="Editor Roles"
                  tooltip="Specify which user roles can edit this map when it requires authentication"
                  setIsEditing={() => {
                    if (!isEditing) setIsEditing(true);
                  }}
                />
              </>
            )}
          </div>
        </CollapsiblePanel>
      </div>

      <div className="flex space-x-2 mt-4">
        <div className={!hasChanges() ? "tooltip tooltip-primary" : ""} data-tip={!hasChanges() ? "No changes to save" : ""}>
          <button className="btn btn-primary" onClick={handleSaveDraft} disabled={!hasChanges() || nameError !== ""}>
            Save Draft
          </button>
        </div>
        <button className="btn btn-error" onClick={handleDeleteMap}>
          Delete Map
        </button>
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

      <DebugView />
      {selectedVersion && (
        <div className="mt-2">
          <span className="font-bold">Selected Version:</span> {selectedVersion.version}
        </div>
      )}
    </div>
  );
};

export default MapConfig;

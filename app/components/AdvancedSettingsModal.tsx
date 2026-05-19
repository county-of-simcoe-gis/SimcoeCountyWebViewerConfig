import React, { useState, useEffect } from "react";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
import axiosInstance from "@/lib/axiosInstance";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import RoleSelector from "./RoleSelector";
import Tooltip from "./Tooltip";
import { FaSave, FaTimes, FaTrash } from "react-icons/fa";

interface AdvancedSettingsModalProps {
  mapConfig: MapConfigType;
  onClose: () => void;
  onSave: (updatedConfig: MapConfigType) => void;
}

const AdvancedSettingsModal: React.FC<AdvancedSettingsModalProps> = ({ mapConfig, onClose, onSave }) => {
  const { validateMapName, deleteMap } = useSettingsStore();
  const { data: session } = useSession();
  const router = useRouter();

  // Local state for form values
  const [localMapName, setLocalMapName] = useState(mapConfig.map_name);
  const [localIsSecured, setLocalIsSecured] = useState(mapConfig.is_secured);
  const [localIsAdvertised, setLocalIsAdvertised] = useState(mapConfig.is_advertised);
  const [localAllowedRoles, setLocalAllowedRoles] = useState(mapConfig.allowed_roles || "");
  const [localEditorRoles, setLocalEditorRoles] = useState(mapConfig.editor_roles || "");
  const [localDescription, setLocalDescription] = useState(mapConfig.description || "");

  // UI state
  const [nameError, setNameError] = useState<string>("");
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Check if user is admin
  useEffect(() => {
    const userRoles = session?.user?.roles || [];
    setIsAdmin(userRoles.includes("admin"));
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

    if (newName !== mapConfig.map_name) {
      const { isValid, error } = await validateMapName(newName);
      if (!isValid) {
        setNameError(error || "Invalid map name.");
      } else {
        setNameError("");
      }
    } else {
      setNameError("");
    }
  };

  const handleSecurityToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalIsSecured(!e.target.checked);
  };

  const hasChanges = () => {
    return (
      localMapName !== mapConfig.map_name ||
      localIsSecured !== mapConfig.is_secured ||
      localIsAdvertised !== mapConfig.is_advertised ||
      localAllowedRoles !== (mapConfig.allowed_roles || "") ||
      localEditorRoles !== (mapConfig.editor_roles || "") ||
      localDescription !== (mapConfig.description || "")
    );
  };

  const handleSave = async () => {
    if (nameError) return;

    setIsSaving(true);

    try {
      // Show URL change warning if map name changed
      if (localMapName !== mapConfig.map_name) {
        const baseUrl = `${localIsSecured ? process.env.NEXT_PUBLIC_MAP_URL_SECURE || "https://opengis2.simcoe.ca" : process.env.NEXT_PUBLIC_MAP_URL_UNSECURE || "https://opengis.simcoe.ca"}`;
        const previewUrl = `${baseUrl}?MAP_ID=${localMapName}`;

        const message = `Warning: URL Change\n\nYou are about to change the map name from:\n${mapConfig.map_name}\n\nto:\n${localMapName}\n\nThis will immediately update the map URL to:\n${previewUrl}\n\nAre you sure you want to continue?`;

        const confirmed = window.confirm(message);

        if (!confirmed) {
          setIsSaving(false);
          return;
        }
      }

      // Create updated config
      const updatedConfig = {
        ...mapConfig,
        map_name: localMapName,
        is_secured: localIsSecured,
        is_advertised: localIsAdvertised,
        allowed_roles: localAllowedRoles,
        editor_roles: localEditorRoles,
        description: localDescription,
      };

      // Save to API
      const response = await axiosInstance.put(`/map/${mapConfig.id}`, updatedConfig);

      if (response.status !== 200) {
        throw new Error("Failed to update map settings");
      }

      // Call parent callback
      onSave(updatedConfig);
      onClose();
    } catch (error) {
      console.error("Error updating map settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges()) {
      const confirmed = window.confirm("You have unsaved changes. Are you sure you want to cancel?");
      if (!confirmed) return;
    }
    onClose();
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(`Are you sure you want to delete "${mapConfig.map_name}"?\n\nThis action cannot be undone and will permanently remove the map and all its versions.`);

    if (!confirmed) return;

    try {
      const success = await deleteMap();
      if (success) {
        onClose();
        router.push("/");
      } else {
        alert("Failed to delete the map. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting map:", error);
      alert("An error occurred while deleting the map. Please try again.");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold"> </h2>
        <button onClick={handleCancel} className="btn btn-ghost btn-sm btn-circle" title="Close">
          <FaTimes />
        </button>
      </div>

      <div className="space-y-6">
        {/* Map Name */}
        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              Map Name
              <Tooltip text="This is the unique identifier for your map that will appear in the URL" />
            </span>
          </label>
          <input type="text" className="input input-bordered" value={localMapName} onChange={handleNameChange} placeholder="Enter map name" />
          {nameError && <p className="text-error text-sm mt-1">{nameError}</p>}
        </div>

        {/* Description */}
        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              Description
              <Tooltip text="This is a description of the map that will appear in the map list" />
            </span>
          </label>
          <textarea className="textarea textarea-bordered" value={localDescription} onChange={(e) => setLocalDescription(e.target.value)} placeholder="Enter map description" />
        </div>
        {/* Public Access Toggle */}
        <div className="form-control">
          <label className="label cursor-pointer">
            <span className="label-text flex items-center gap-2">
              Publicly accessible
              <Tooltip text="When disabled, the map will require authentication and only be accessible to users with specific roles" />
            </span>
            <input type="checkbox" className="toggle toggle-primary" checked={!localIsSecured} onChange={handleSecurityToggle} />
          </label>
        </div>
        {/* Advertise Toggle */}
        <div className="form-control">
          <label className="label cursor-pointer">
            <span className="label-text flex items-center gap-2">
              Advertise
              <Tooltip text="When disabled, the map will not appear in the Available Maps list on the web map" />
            </span>
            <input type="checkbox" className="toggle toggle-primary" checked={localIsAdvertised} onChange={(e) => setLocalIsAdvertised(e.target.checked)} />
          </label>
        </div>
        {/* Role Selectors - Only visible to admins */}
        {isAdmin && (
          <>
            <RoleSelector
              roles={localAllowedRoles}
              onRolesChange={setLocalAllowedRoles}
              availableRoles={availableRoles}
              isLoading={isLoadingRoles}
              isAdmin={isAdmin}
              isEditing={true}
              badgeColor="primary"
              label="Audience"
              tooltip="Specify which user roles can access this map when it requires authentication"
              setIsEditing={() => {}} // No-op since we're always editing in this modal
            />

            <RoleSelector
              roles={localEditorRoles}
              onRolesChange={setLocalEditorRoles}
              availableRoles={availableRoles}
              isLoading={isLoadingRoles}
              isAdmin={isAdmin}
              isEditing={true}
              badgeColor="secondary"
              label="Editors"
              tooltip="Specify which user roles can edit this map when it requires authentication"
              setIsEditing={() => {}} // No-op since we're always editing in this modal
            />
          </>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex justify-between items-center mt-8">
        {/* Save and Cancel buttons on the left */}
        <div className="flex gap-2">
          <button onClick={handleSave} className="btn btn-primary" disabled={!!nameError || !hasChanges() || isSaving}>
            {isSaving ? <span className="loading loading-spinner loading-sm"></span> : <FaSave className="mr-2" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <button onClick={handleCancel} className="btn btn-ghost" disabled={isSaving}>
            Cancel
          </button>
        </div>

        {/* Delete button on the right with more spacing */}
        <button onClick={handleDelete} className="btn btn-error ml-8" disabled={isSaving} title="Delete this map permanently">
          <FaTrash className="mr-2" />
          Delete Map
        </button>
      </div>
    </div>
  );
};

export default AdvancedSettingsModal;

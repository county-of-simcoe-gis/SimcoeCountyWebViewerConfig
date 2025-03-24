import React, { useState } from "react";
import { FaInfoCircle, FaTimes } from "react-icons/fa";

interface RoleSelectorProps {
  roles: string;
  onRolesChange: (roles: string) => void;
  availableRoles: string[];
  isLoading: boolean;
  isAdmin: boolean;
  isEditing: boolean;
  badgeColor: "primary" | "secondary";
  label: string;
  tooltip: string;
  setIsEditing?: () => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ roles, onRolesChange, availableRoles, isLoading, isAdmin, isEditing, badgeColor, label, tooltip, setIsEditing }) => {
  const [roleInputValue, setRoleInputValue] = useState<string>("");
  const [showErrorModal, setShowErrorModal] = useState<boolean>(false);
  const [errorModalMessage, setErrorModalMessage] = useState<string>("");

  // Parse roles from comma-separated string
  const parseRoles = (rolesStr: string): string[] => {
    if (!rolesStr || rolesStr.trim() === "") return [];
    return rolesStr
      .split(",")
      .map((role) => role.trim())
      .filter(Boolean);
  };

  // Join roles into comma-separated string
  const joinRoles = (rolesArr: string[]): string => {
    return rolesArr.join(",");
  };

  // Add a role to the list
  const handleAddRole = () => {
    if (!roleInputValue.trim()) return;

    const roleExists = availableRoles.includes(roleInputValue);

    // Only admin users can add roles that don't exist in available roles
    if (!roleExists && !isAdmin) {
      setErrorModalMessage(`Only administrators can add custom roles that don't exist. The role &quot;${roleInputValue}&quot; is not in the available roles list.`);
      setShowErrorModal(true);
      return;
    }

    const currentRoles = parseRoles(roles);
    if (currentRoles.includes(roleInputValue)) {
      setRoleInputValue("");
      return;
    }

    const newRoles = [...currentRoles, roleInputValue];
    onRolesChange(joinRoles(newRoles));
    setRoleInputValue("");
  };

  // Remove a role from the list
  const handleRemoveRole = (roleToRemove: string) => {
    const currentRoles = parseRoles(roles);
    const newRoles = currentRoles.filter((role) => role !== roleToRemove);
    onRolesChange(joinRoles(newRoles));
  };

  return (
    <div className="mb-4">
      <label className="label">
        <span className="label-text flex items-center gap-2">
          {label}
          <div className="tooltip" data-tip={tooltip}>
            <FaInfoCircle className="w-4 h-4 text-blue-500" />
          </div>
        </span>
      </label>

      {/* Tags Display */}
      <div className="flex flex-wrap gap-2 mb-2">
        {parseRoles(roles).map((role, index) => (
          <div key={index} className={`badge badge-${badgeColor} badge-lg gap-1`}>
            {role}
            {isEditing && (
              <button onClick={() => handleRemoveRole(role)} className="btn btn-xs btn-ghost btn-circle">
                <FaTimes />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Role Input and Dropdown */}
      {isEditing && (
        <div className="flex gap-2">
          <div className="dropdown dropdown-top flex-grow">
            <input
              type="text"
              className="input input-bordered w-full"
              value={roleInputValue}
              onChange={(e) => setRoleInputValue(e.target.value)}
              onClick={() => {
                if (setIsEditing) setIsEditing();
              }}
              placeholder="Select or type a role"
              tabIndex={0}
            />
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-full max-h-60 overflow-auto">
              {isLoading ? (
                <li className="text-center py-2">Loading roles...</li>
              ) : (
                availableRoles
                  .filter((role) => role.toLowerCase().includes(roleInputValue.toLowerCase()))
                  .map((role, index) => (
                    <li key={index}>
                      <a
                        onClick={() => {
                          setRoleInputValue(role);
                        }}
                      >
                        {role}
                      </a>
                    </li>
                  ))
              )}
            </ul>
          </div>
          <button className="btn btn-primary" onClick={handleAddRole} disabled={!roleInputValue.trim()}>
            Add
          </button>
        </div>
      )}

      {/* Error Modal */}
      {showErrorModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Permission Error</h3>
            <p className="py-4" dangerouslySetInnerHTML={{ __html: errorModalMessage }} />
            <div className="modal-action">
              <button className="btn" onClick={() => setShowErrorModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleSelector;

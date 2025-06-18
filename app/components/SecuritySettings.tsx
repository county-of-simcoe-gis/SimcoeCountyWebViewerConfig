import React, { useState } from "react";
import { SecuritySettingsType } from "../interfaces/SecuritySettingsType";

const SecuritySettings: React.FC = () => {
  // Initialize state for security settings
  const [settings, setSettings] = useState<SecuritySettingsType>({
    is_secured: false,
    allowed_roles: "",
    editor_roles: "",
  });

  // Handle change in input fields
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Security Settings</h2>
      <div className="form-control mb-4">
        <label className="label cursor-pointer">
          <span className="label-text">Is Secured</span>
          <input type="checkbox" name="is_secured" className="toggle toggle-primary" checked={settings.is_secured} onChange={handleChange} />
        </label>
      </div>
      <div className="mb-4">
        <label className="label">Allowed Roles</label>
        <textarea name="allowed_roles" className="textarea textarea-bordered w-full" value={settings.allowed_roles} onChange={handleChange} placeholder="Enter allowed roles, separated by commas" />
      </div>
      <div className="mb-4">
        <label className="label">Editor Roles</label>
        <textarea name="editor_roles" className="textarea textarea-bordered w-full" value={settings.editor_roles} onChange={handleChange} placeholder="Enter editor roles, separated by commas" />
      </div>
    </div>
  );
};

export default SecuritySettings;

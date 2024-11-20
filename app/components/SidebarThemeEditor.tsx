import React, { useState } from "react";
import { SidebarThemeComponent } from "@/interfaces/MapConfigJsonContent";

interface SidebarThemeEditorProps {
  items: SidebarThemeComponent[];
  onUpdate: (updatedItems: SidebarThemeComponent[]) => void;
}

const SidebarThemeEditor: React.FC<SidebarThemeEditorProps> = ({ items, onUpdate }) => {
  const [editedItems, setEditedItems] = useState<SidebarThemeComponent[]>(items);

  const handleChange = (index: number, field: keyof SidebarThemeComponent, value: SidebarThemeComponent[keyof SidebarThemeComponent]) => {
    const newItems = [...editedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedItems(newItems);
  };

  const handleSave = () => {
    onUpdate(editedItems);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Sidebar Themes</h2>
      <ul className="space-y-4">
        {editedItems.map((item, index) => (
          <li key={item.id} className="flex items-center justify-between">
            <input type="text" className="input input-bordered w-full mr-2" value={item.name || ""} onChange={(e) => handleChange(index, "name", e.target.value)} placeholder="Name" />
            <label className="flex items-center">
              <input type="checkbox" className="checkbox" checked={item.enabled} onChange={(e) => handleChange(index, "enabled", e.target.checked)} />
              <span className="ml-2">Enabled</span>
            </label>
          </li>
        ))}
      </ul>
      <button className="btn btn-primary mt-4" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
};

export default SidebarThemeEditor;

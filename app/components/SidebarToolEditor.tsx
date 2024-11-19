import React, { useState } from "react";
import { SidebarToolComponent } from "@/interfaces/MapConfigJsonContent";

interface SidebarToolEditorProps {
  tools: SidebarToolComponent[];
  onUpdate: (updatedTools: SidebarToolComponent[]) => void;
}

const SidebarToolEditor: React.FC<SidebarToolEditorProps> = ({ tools, onUpdate }) => {
  const [editedTools, setEditedTools] = useState<SidebarToolComponent[]>(tools);

  const handleChange = (index: number, field: keyof SidebarToolComponent, value: any) => {
    const newTools = [...editedTools];
    newTools[index] = { ...newTools[index], [field]: value };
    setEditedTools(newTools);
  };

  const handleConfigChange = (index: number, field: keyof SidebarToolComponent["config"], value: any) => {
    const newTools = [...editedTools];
    newTools[index].config = {
      ...newTools[index].config,
      [field]: value,
    };
    setEditedTools(newTools);
  };

  const handleSave = () => {
    onUpdate(editedTools);
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Sidebar Tools</h2>
      <ul className="space-y-4">
        {editedTools.map((tool, index) => (
          <li key={tool.id} className="flex flex-col space-y-2">
            <input type="text" className="input input-bordered w-full" value={tool.name} onChange={(e) => handleChange(index, "name", e.target.value)} placeholder="Tool Name" />
            <input
              type="text"
              className="input input-bordered w-full"
              value={tool.config?.mapTitle || ""}
              onChange={(e) => handleConfigChange(index, "mapTitle", e.target.value)}
              placeholder="Map Title"
            />
          </li>
        ))}
      </ul>
      <button className="btn btn-primary mt-4" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
};

export default SidebarToolEditor;

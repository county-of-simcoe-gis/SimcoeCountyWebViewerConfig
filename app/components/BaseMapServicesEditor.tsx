import React, { useState } from "react";
import { BaseMapServices, ImageryService } from "@/interfaces/MapConfigJsonContent";

interface BaseMapServicesEditorProps {
  baseMapServices: BaseMapServices;
  onUpdate: (updatedServices: BaseMapServices) => void;
}

const BaseMapServicesEditor: React.FC<BaseMapServicesEditorProps> = ({ baseMapServices, onUpdate }) => {
  const [editedServices, setEditedServices] = useState<ImageryService[]>(baseMapServices.imageryServices);

  const handleChange = (index: number, field: keyof ImageryService, value: any) => {
    const newServices = [...editedServices];
    newServices[index] = { ...newServices[index], [field]: value };
    setEditedServices(newServices);
  };

  const handleAddService = () => {
    const newService: ImageryService = {
      url: "",
      name: "",
      fullExtent: [0, 0, 0, 0],
      type: "",
    };
    setEditedServices([...editedServices, newService]);
  };

  const handleSave = () => {
    onUpdate({ imageryServices: editedServices });
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Base Map Services</h2>
      <ul className="space-y-4">
        {editedServices.map((service, index) => (
          <li key={index} className="flex flex-col space-y-2">
            <div>
              <label className="label">
                <span className="label-text">Name:</span>
                <input type="text" className="input input-bordered w-full" value={service.name} onChange={(e) => handleChange(index, "name", e.target.value)} />
              </label>
            </div>
            <div>
              <label className="label">
                <span className="label-text">URL:</span>
                <input type="text" className="input input-bordered w-full" value={service.url} onChange={(e) => handleChange(index, "url", e.target.value)} />
              </label>
            </div>
            <div>
              <label className="label">
                <span className="label-text">Type:</span>
                <input type="text" className="input input-bordered w-full" value={service.type} onChange={(e) => handleChange(index, "type", e.target.value)} />
              </label>
            </div>
            <div>
              <label className="label">
                <span className="label-text">Full Extent:</span>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  value={service.fullExtent.join(", ")}
                  onChange={(e) => handleChange(index, "fullExtent", e.target.value.split(",").map(Number))}
                  placeholder="Enter as: minX, minY, maxX, maxY"
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
      <button className="btn btn-primary mt-4" onClick={handleAddService}>
        Add Service
      </button>
      <button className="btn btn-success mt-2" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
};

export default BaseMapServicesEditor;

import React, { useState } from "react";
import { MapConfigDetails, BaseMapServices, ImageryService } from "@/interfaces/MapConfigDetails";
import { BasemapSettingsType } from "@/interfaces/BasemapSettingsType";
import { BasemapSourceType } from "@/interfaces/BasemapSourceType";

interface BaseMapSettingsProps {
  editableConfig: MapConfigDetails;
  handleConfigChange: (field: string, value: BaseMapServices) => void;
}

const BaseMapSettings: React.FC<BaseMapSettingsProps> = ({ editableConfig, handleConfigChange }) => {
  const [editedServices, setEditedServices] = useState<BasemapSourceType[]>(editableConfig.baseMapServices?.imageryServices || []);

  const handleServiceChange = (index: number, field: keyof BasemapSourceType, value: string | number[]) => {
    const newServices = [...editedServices];
    if (field === "fullExtent" && Array.isArray(value)) {
      newServices[index] = { ...newServices[index], [field]: value as [number, number, number, number] };
    } else {
      newServices[index] = { ...newServices[index], [field]: value };
    }

    setEditedServices(newServices);
    handleConfigChange("baseMapServices", { imageryServices: newServices });
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit BaseMap Services</h2>
      <ul className="space-y-4">
        {editedServices.map((service, index) => (
          <li key={index} className="p-4 border rounded-lg bg-white shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Name</label>
                <input type="text" className="input input-bordered w-full" value={service.name} onChange={(e) => handleServiceChange(index, "name", e.target.value)} placeholder="Service Name" />
              </div>
              <div>
                <label className="label">URL</label>
                <input type="text" className="input input-bordered w-full" value={service.url} onChange={(e) => handleServiceChange(index, "url", e.target.value)} placeholder="Service URL" />
              </div>
              <div>
                <label className="label">Type</label>
                <input type="text" className="input input-bordered w-full" value={service.type} onChange={(e) => handleServiceChange(index, "type", e.target.value)} placeholder="Service Type" />
              </div>
              <div>
                <label className="label">Full Extent [minX, minY, maxX, maxY]</label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  value={service.fullExtent.join(", ")}
                  onChange={(e) => {
                    const values = e.target.value.split(",").map((v) => parseFloat(v.trim()));
                    if (values.length === 4 && values.every((v) => !isNaN(v))) {
                      handleServiceChange(index, "fullExtent", values as [number, number, number, number]);
                    }
                  }}
                  placeholder="e.g., -180, -90, 180, 90"
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BaseMapSettings;

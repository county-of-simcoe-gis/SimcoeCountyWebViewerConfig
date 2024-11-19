import React from "react";
import { MapConfigJsonType } from "@/interfaces/MapConfigJson";

interface JsonContentListProps {
  versions: MapConfigJsonType[];
  onSelect: (version: MapConfigJsonType) => void;
}

const JsonContentList: React.FC<JsonContentListProps> = ({ versions, onSelect }) => {
  return (
    <div className="p-4 bg-base-200">
      <h2 className="text-xl font-bold mb-4">Version History</h2>
      <div className="overflow-x-auto">
        <table className="table w-full">
          <thead>
            <tr>
              <th>Version</th>
              <th>Created Date</th>
              <th>Created By</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {versions
              .sort((a, b) => b.version - a.version) // Sort by version descending
              .map((version) => (
                <tr key={version.id} className={version.active ? "bg-base-200" : ""}>
                  <td>{version.version}</td>
                  <td>{new Date(version.created_date).toLocaleString()}</td>
                  <td>{version.created_by}</td>
                  <td>
                    <span className={`badge ${version.active ? "badge-success" : "badge-ghost"}`}>{version.active ? "Active" : "Inactive"}</span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-sm btn-primary" onClick={() => onSelect(version)}>
                        View/Edit
                      </button>
                      {!version.active && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => {
                            // Handle setting as active
                            onSelect({ ...version, active: true });
                          }}
                        >
                          Set Active
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default JsonContentList;

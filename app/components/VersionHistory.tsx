"use client";

import React from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { tbl_map_settings_json } from "@prisma/client";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";

interface VersionHistoryProps {
  versions: tbl_map_settings_json[];
  onSelect: (version: tbl_map_settings_json) => Promise<void>;
}

const VersionHistory: React.FC<VersionHistoryProps> = ({ versions, onSelect }) => {
  const { selectVersion, publishVersion, unpublishVersion } = useSettingsStore();
  const router = useRouter();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);

  const indexOfLastVersion = currentPage * itemsPerPage;
  const indexOfFirstVersion = indexOfLastVersion - itemsPerPage;
  const currentVersions = versions.slice(indexOfFirstVersion, indexOfLastVersion);

  const handlePublishVersion = (version: tbl_map_settings_json) => {
    onSelect(version);
    publishVersion(version.id);
  };

  const handleUnpublishVersion = (version: tbl_map_settings_json) => {
    if (!window.confirm("Are you sure you want to unpublish this version?")) {
      return;
    }
    onSelect(version);
    unpublishVersion(version.id);
  };

  const handleCopyToNewMap = async (version: tbl_map_settings_json) => {
    if (!window.confirm("Are you sure you want to copy to a new map?")) {
      return;
    }

    try {
      const response = await axiosInstance.post("/map/copy", { versionId: version.id });

      if (response.status !== 201) {
        console.error("Failed to copy map config");
        return;
      }

      const newMap = response.data;
      router.push(`/mapconfig/${newMap.parent_id}`);
    } catch (error) {
      console.error("Error copying map config", error);
    }
  };

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(event.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="p-4 bg-base-200">
      <div className="overflow-x-auto">
        <table className="table w-full">
          <thead>
            <tr>
              <th>Version</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Created By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentVersions
              .sort((a, b) => b.version - a.version)
              .map((version) => (
                <tr key={version.id} className={version.active ? "bg-base-200" : ""}>
                  <td>{version.version}</td>
                  <td>
                    <span className={`badge ${version.active ? "badge-success" : "badge-ghost"}`}>{version.active ? "Published" : ""}</span>
                  </td>
                  <td>{new Date(version.created_date || "").toLocaleString()}</td>
                  <td>{version.created_by}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-sm btn-primary" onClick={() => selectVersion(version)}>
                        View/Edit
                      </button>
                      {version.active && (
                        <button className="btn btn-sm btn-secondary" onClick={() => handleUnpublishVersion(version)}>
                          Unpublish Version
                        </button>
                      )}
                      {!version.active && (
                        <button className="btn btn-sm btn-success" onClick={() => handlePublishVersion(version)}>
                          Publish Version
                        </button>
                      )}
                      <button className="btn btn-sm btn-secondary" onClick={() => handleCopyToNewMap(version)}>
                        Copy to New Map
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        <div className="flex justify-between items-center mt-4">
          <select id="itemsPerPage" value={itemsPerPage} onChange={handleItemsPerPageChange} className="select select-bordered" title="Select number of items per page">
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <div className="pagination">
            {Array.from({ length: Math.ceil(versions.length / itemsPerPage) }, (_, index) => (
              <button key={index + 1} onClick={() => handlePageChange(index + 1)} className={`btn ${currentPage === index + 1 ? "btn-active" : ""}`}>
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VersionHistory;

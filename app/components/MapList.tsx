"use client";
import React, { useState, useEffect } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import Link from "next/link";
import { FaLock, FaLockOpen, FaArchive, FaCheckCircle, FaExclamationTriangle, FaFileAlt, FaBullhorn } from "react-icons/fa";
import { tbl_map_settings_json } from "@prisma/client";
import { useRouter } from "next/navigation";

// This component displays the list of map configurations with filtering and sorting.
const MapList: React.FC = () => {
  const [mapConfigs, setMapConfigs] = useState<MapConfigType[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof MapConfigType;
    direction: "asc" | "desc" | null;
  }>({
    key: "map_name",
    direction: null,
  });
  const [filters, setFilters] = useState<Partial<Record<keyof MapConfigType, string>>>({
    has_active_version: "true", // Default to showing published maps
    is_archived: "false", // Default to hiding archived maps
  });
  const router = useRouter();

  const fetchData = async () => {
    const response = await axiosInstance.get("/map");
    setMapConfigs(response.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSort = (key: keyof MapConfigType) => {
    let direction: "asc" | "desc" | null = "asc";

    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") direction = "desc";
      else if (sortConfig.direction === "desc") direction = null;
    }

    setSortConfig({ key, direction });
  };

  const sortedAndFilteredData = React.useMemo(() => {
    let filteredData = [...mapConfigs];

    // Apply filters
    Object.keys(filters).forEach((key) => {
      const filterValue = filters[key as keyof MapConfigType]?.toLowerCase();
      if (filterValue) {
        filteredData = filteredData.filter((item) =>
          String(item[key as keyof MapConfigType])
            .toLowerCase()
            .includes(filterValue),
        );
      }
    });

    // Apply sorting
    if (sortConfig.direction) {
      filteredData.sort((a, b) => {
        const aValue = String(a[sortConfig.key]);
        const bValue = String(b[sortConfig.key]);

        if (sortConfig.direction === "asc") {
          return aValue.localeCompare(bValue);
        }
        return bValue.localeCompare(aValue);
      });
    }

    return filteredData;
  }, [mapConfigs, sortConfig, filters]);

  const handleCopy = async (mapConfig: MapConfigType) => {
    try {
      // Get the active version for this map
      const activeVersion = await axiosInstance.get(`/map/${mapConfig.id}/json`);
      const activeVersionId = activeVersion.data.find((v: tbl_map_settings_json) => v.active)?.id;

      if (!activeVersionId) {
        console.error("No active version found for map");
        return;
      }

      // Call the copy endpoint with the active version ID
      const response = await axiosInstance.post("/map/copy", {
        versionId: activeVersionId,
      });

      if (response.status === 201) {
        // Redirect to the new map's configuration page
        router.push(`/mapconfig/${response.data.parent_id}`);
      }
    } catch (error) {
      console.error("Error copying map:", error);
    }
  };

  return (
    <div className="max-h-[70vh] overflow-scroll border rounded-lg">
      <table className="table w-full whitespace-nowrap">
        <thead>
          <tr>
            {["map_name", "changed_date", "changed_by", "is_secured", "is_advertised", "is_archived", "has_active_version", "total_versions", "actions"].map((key) => (
              <th key={key}>
                <div>
                  {key !== "actions" ? (
                    <>
                      <button onClick={() => handleSort(key as keyof MapConfigType)} className="font-bold">
                        {key === "is_secured" && "SECURED"}
                        {key === "is_advertised" && "ADVERTISED"}
                        {key === "is_archived" && "ARCHIVED"}
                        {key === "has_active_version" && "PUBLISHED"}
                        {key === "total_versions" && "VERSIONS"}
                        {!["is_secured", "is_advertised", "is_archived", "has_active_version", "total_versions"].includes(key) && key.replace(/_/g, " ").toUpperCase()}
                        {sortConfig.key === key && <span className="ml-1">{sortConfig.direction === "asc" ? "↑" : sortConfig.direction === "desc" ? "↓" : ""}</span>}
                      </button>
                      {["is_secured", "is_advertised", "is_archived", "has_active_version"].includes(key) ? (
                        <select
                          aria-label={`Filter by ${key.replace(/_/g, " ")}`}
                          className="block w-full mt-1 px-2 py-1 text-sm border rounded"
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          value={filters[key as keyof MapConfigType] || ""}
                        >
                          <option value="">All</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      ) : key !== "total_versions" ? (
                        <input
                          type="text"
                          placeholder="Filter..."
                          className="block w-full mt-1 px-2 py-1 text-sm border rounded"
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                        />
                      ) : null}
                    </>
                  ) : (
                    <span className="font-bold">ACTIONS</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedAndFilteredData.map((mapConfig) => (
            <tr key={mapConfig.id} className={mapConfig.is_archived ? "opacity-60 bg-gray-50" : ""}>
              <td>
                <Link href={`/mapconfig/${mapConfig.id}`} className={mapConfig.is_archived ? "text-gray-500" : ""}>
                  {mapConfig.map_name}
                  {mapConfig.is_archived && <span className="ml-2 text-xs text-gray-400">(Archived)</span>}
                </Link>
              </td>
              <td>{new Date(mapConfig.changed_date).toLocaleDateString()}</td>
              <td>{mapConfig.changed_by}</td>
              <td>
                <div className="flex justify-center">{mapConfig.is_secured ? <FaLock className="text-gray-600" title="Secured" /> : <FaLockOpen className="text-gray-400" title="Unsecured" />}</div>
              </td>
              <td>
                <div className="flex justify-center">{mapConfig.is_advertised ? <FaBullhorn className="text-blue-500" title="Advertised" /> : <span className="text-gray-400">—</span>}</div>
              </td>
              <td>
                <div className="flex justify-center">{mapConfig.is_archived ? <FaArchive className="text-orange-500" title="Archived" /> : <span className="text-gray-400">—</span>}</div>
              </td>
              <td>
                <div className="flex justify-center">
                  {mapConfig.has_active_version ? (
                    <FaCheckCircle className="text-green-500" title="Has published version" />
                  ) : mapConfig.total_versions > 0 ? (
                    <FaExclamationTriangle className="text-yellow-500" title="Has versions but none published" />
                  ) : (
                    <span className="text-red-500 text-sm" title="No versions">
                      ∅
                    </span>
                  )}
                </div>
              </td>
              <td>
                <div className="flex justify-center items-center">
                  <FaFileAlt className="text-blue-500 mr-1" />
                  <span className="text-sm font-medium">{mapConfig.total_versions}</span>
                </div>
              </td>
              <td>
                <div className="flex gap-2">
                  <Link href={`/mapconfig/${mapConfig.id}`} className="btn btn-sm">
                    Edit
                  </Link>
                  <button
                    onClick={() =>
                      window.open(
                        `${
                          mapConfig.is_secured ? process.env.NEXT_PUBLIC_MAP_URL_SECURE || "https://opengis2.simcoe.ca" : process.env.NEXT_PUBLIC_MAP_URL_UNSECURE || "https://opengis.simcoe.ca"
                        }?MAP_ID=${mapConfig.map_name}`,
                        "_blank",
                      )
                    }
                    className="btn btn-sm"
                    disabled={mapConfig.is_archived || !mapConfig.has_active_version}
                  >
                    Preview
                  </button>
                  <button onClick={() => handleCopy(mapConfig)} className="btn btn-sm" disabled={mapConfig.total_versions === 0}>
                    Copy
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MapList;

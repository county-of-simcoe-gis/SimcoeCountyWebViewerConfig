"use client";
import React, { useState, useEffect } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import Link from "next/link";
import { FaLock, FaLockOpen } from "react-icons/fa";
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
  const [filters, setFilters] = useState<Partial<Record<keyof MapConfigType, string>>>({});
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
            .includes(filterValue)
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
            {["map_name", "changed_date", "changed_by", "is_secured", "actions"].map((key) => (
              <th key={key}>
                <div>
                  {key !== "actions" ? (
                    <>
                      <button onClick={() => handleSort(key as keyof MapConfigType)} className="font-bold">
                        {key.replace(/_/g, " ").toUpperCase()}
                        {sortConfig.key === key && <span className="ml-1">{sortConfig.direction === "asc" ? "↑" : sortConfig.direction === "desc" ? "↓" : ""}</span>}
                      </button>
                      {key === "is_secured" ? (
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
                      ) : (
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
                      )}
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
            <tr key={mapConfig.id}>
              <td>
                <Link href={`/mapconfig/${mapConfig.id}`}>{mapConfig.map_name}</Link>
              </td>
              <td>{new Date(mapConfig.changed_date).toLocaleDateString()}</td>
              <td>{mapConfig.changed_by}</td>
              <td>
                <div className="flex justify-center">{mapConfig.is_secured ? <FaLock className="text-gray-600" /> : <FaLockOpen className="text-gray-400" />}</div>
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
                          mapConfig.is_secured
                            ? process.env.NEXT_PUBLIC_MAP_URL_SECURE || "https://giswebdev.simcoe.ca/secure"
                            : process.env.NEXT_PUBLIC_MAP_URL_UNSECURE || "https://giswebdev.simcoe.ca"
                        }?MAP_ID=${mapConfig.map_name}`,
                        "_blank"
                      )
                    }
                    className="btn btn-sm"
                  >
                    Preview
                  </button>
                  <button onClick={() => handleCopy(mapConfig)} className="btn btn-sm">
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

"use client";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import Link from "next/link";
import { FaLock, FaLockOpen, FaPlus } from "react-icons/fa";

export default function Page() {
  const [mapConfigs, setMapConfigs] = useState<MapConfigType[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: keyof MapConfigType; direction: "asc" | "desc" | null }>({
    key: "map_name",
    direction: null,
  });
  const [filters, setFilters] = useState<Partial<Record<keyof MapConfigType, string>>>({});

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

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Link href="/mapconfig/new" className="btn btn-primary">
          <FaPlus className="mr-2" />
          New Map
        </Link>
      </div>
      <div className="max-h-[70vh] overflow-scroll border rounded-lg">
        <table className="table w-full whitespace-nowrap">
          <thead>
            <tr>
              {["map_name", "changed_date", "changed_by", "is_secured", "allowed_roles", "editor_roles", "is_default", "is_archived", "actions"].map((key) => (
                <th key={key}>
                  <div>
                    {key !== "actions" ? (
                      <>
                        <button onClick={() => handleSort(key as keyof MapConfigType)} className="font-bold">
                          {key.replace(/_/g, " ").toUpperCase()}
                          {sortConfig.key === key && <span className="ml-1">{sortConfig.direction === "asc" ? "↑" : sortConfig.direction === "desc" ? "↓" : ""}</span>}
                        </button>
                        {key === "is_secured" || key === "is_default" || key === "is_archived" ? (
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
                <td>{mapConfig.allowed_roles}</td>
                <td>{mapConfig.editor_roles}</td>
                <td>{mapConfig.is_default ? "Yes" : "No"}</td>
                <td>{mapConfig.is_archived ? "Yes" : "No"}</td>
                <td>
                  <div className="flex gap-2">
                    <Link href={`/mapconfig/${mapConfig.id}`} className="btn btn-sm">
                      Edit
                    </Link>
                    <button onClick={() => window.open(`https://${mapConfig.is_secured ? "opengis2" : "opengis"}.simcoe.ca?MAP_ID=${mapConfig.id}`, "_blank")} className="btn btn-sm">
                      Preview
                    </button>
                    <button onClick={() => navigator.clipboard.writeText(JSON.stringify(mapConfig))} className="btn btn-sm">
                      Copy
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

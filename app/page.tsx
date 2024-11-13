"use client";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import Link from "next/link";

export default function Page() {
  const [mapConfigs, setMapConfigs] = useState<MapConfigType[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: keyof MapConfigType; direction: "asc" | "desc" | null }>({
    key: "name",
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
    <div className="overflow-x-auto">
      <table className="table w-full">
        <thead>
          <tr>
            {["name", "date_created", "is_secured", "allowed_roles", "editor_roles", "author", "published", "version"].map((key) => (
              <th key={key}>
                <div>
                  <button onClick={() => handleSort(key as keyof MapConfigType)} className="font-bold">
                    {key.replace(/_/g, " ").toUpperCase()}
                    {sortConfig.key === key && <span className="ml-1">{sortConfig.direction === "asc" ? "↑" : sortConfig.direction === "desc" ? "↓" : ""}</span>}
                  </button>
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
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedAndFilteredData.map((mapConfig) => (
            <tr key={mapConfig.id}>
              <td>
                <Link href={`/mapconfig/${mapConfig.id}`}>{mapConfig.name}</Link>
              </td>
              <td>{mapConfig.date_created}</td>
              <td>{mapConfig.is_secured ? "Yes" : "No"}</td>
              <td>{mapConfig.allowed_roles}</td>
              <td>{mapConfig.editor_roles}</td>
              <td>{mapConfig.author}</td>
              <td>{mapConfig.published ? "Yes" : "No"}</td>
              <td>{mapConfig.version}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import Link from "next/link";

export default function MapConfigList() {
  const [mapConfigs, setMapConfigs] = useState<MapConfigType[]>([]);
  const fetchData = async () => {
    const response = await axiosInstance.get("/map");
    setMapConfigs(response.data);
  };
  useEffect(() => {
    fetchData();
  }, []);
  return (
    <div className="overflow-x-auto">
      <table className="table w-full">
        <thead>
          <tr>
            <th>ID</th>
            <th>Date Created</th>
            <th>Is Secured</th>
            <th>Allowed Roles</th>
            <th>Editor Roles</th>
            <th>Author</th>
            <th>Published</th>
            <th>Version</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {mapConfigs.map((mapConfig) => (
            <tr key={mapConfig.id}>
              <td>
                <Link href={`/mapconfig/${mapConfig.id}`}>{mapConfig.id}</Link>
              </td>
              <td>{mapConfig.date_created}</td>
              <td>{mapConfig.is_secured ? "Yes" : "No"}</td>
              <td>{mapConfig.allowed_roles}</td>
              <td>{mapConfig.editor_roles}</td>
              <td>{mapConfig.author}</td>
              <td>{mapConfig.published ? "Yes" : "No"}</td>
              <td>{mapConfig.version}</td>
              <td>{mapConfig.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

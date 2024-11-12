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
    <div>
      <ul>
        {mapConfigs.map((mapConfig) => (
          <li key={mapConfig.id}>
            <Link href={`/mapconfig/${mapConfig.id}`}>{mapConfig.id}</Link>
            <div>Date Created: {mapConfig.date_created}</div>
            <div>Is Secured: {mapConfig.is_secured ? "Yes" : "No"}</div>
            <div>Allowed Roles: {mapConfig.allowed_roles}</div>
            <div>Editor Roles: {mapConfig.editor_roles}</div>
            <div>Author: {mapConfig.author}</div>
            <div>Published: {mapConfig.published ? "Yes" : "No"}</div>
            <div>Version: {mapConfig.version}</div>
            <div>Name: {mapConfig.name}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

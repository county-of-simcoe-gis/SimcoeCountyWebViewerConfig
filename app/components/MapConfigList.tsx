"use client";
import MapConfig from "@/components/MapConfig";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";

export default function MapConfigList() {
  const [mapConfigs, setMapConfigs] = useState<MapConfigType[]>([]);

  const fetchData = async () => {
    const response = await axiosInstance.get("/map");
    setMapConfigs(response.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sort mapConfigs by id
  const sortedMapConfigs = [...mapConfigs].sort((a, b) => Number(a.id) - Number(b.id));

  return (
    <div>
      <ul>
        {sortedMapConfigs.map((mapConfig) => (
          <li key={mapConfig.id}>
            <MapConfig mapConfig={mapConfig} />
            <hr />
          </li>
        ))}
      </ul>
    </div>
  );
}

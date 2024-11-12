"use client";
import MapConfig from "@/components/MapConfig";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
export default function Index() {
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
            TEST
            <MapConfig mapConfig={mapConfig} />
            <hr />
          </li>
        ))}
      </ul>
    </div>
  );
}

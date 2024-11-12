"use client";
import MapConfig from "@/components/MapConfig";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useEffect, useState } from "react";

interface Params {
  params: {
    id: string;
  };
}
export default function MapConfigPage({ params }: Params) {
  const { id } = params;

  const [mapConfig, setMapConfig] = useState<MapConfigType | null>(null);

  const fetchData = async () => {
    if (id) {
      const response = await axiosInstance.get(`/map/${id}`);
      setMapConfig(response.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  return <div>{mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}</div>;
}

import { useRouter } from "next/router";
import MapConfig from "@/components/MapConfig";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import { useEffect, useState } from "react";

const MapConfigPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [mapConfig, setMapConfig] = useState<MapConfigType>();
  const fetchData = async () => {
    const response = await axiosInstance.get(`/map/${id}`);
    setMapConfig(response.data);
  };
  useEffect(() => {
    fetchData();
  }, []);
  return <div>{mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}</div>;
};

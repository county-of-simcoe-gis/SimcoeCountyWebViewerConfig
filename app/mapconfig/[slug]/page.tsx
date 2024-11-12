"use client";
import MapConfig from "@/components/MapConfig";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import React, { useEffect, useState } from "react";

interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    const fetchSlug = async () => {
      const resolvedParams = await params;
      setSlug(resolvedParams.slug);
    };
    fetchSlug();
  }, [params]);

  const id = slug;

  const [mapConfig, setMapConfig] = useState<MapConfigType | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        const response = await axiosInstance.get(`/map/${id}`);
        setMapConfig(response.data);
      }
    };
    fetchData();
  }, [id]);

  return <div>{mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}</div>;
}

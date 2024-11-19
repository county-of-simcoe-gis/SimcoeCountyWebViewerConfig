"use client";
import MapConfig from "@/components/MapConfig";
import JsonContentList from "@/components/JsonContentList";
import JsonContentEditor from "@/components/JsonContentEditor";
import axiosInstance from "@/lib/axiosInstance";
import { MapConfigType } from "@/interfaces/MapConfig";
import { MapConfigJsonType } from "@/interfaces/MapConfigJson";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const [slug, setSlug] = useState<string | null>(null);
  const router = useRouter();
  const [versions, setVersions] = useState<MapConfigJsonType[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<MapConfigJsonType | null>(null);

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

  useEffect(() => {
    const fetchVersions = async () => {
      if (mapConfig?.id) {
        try {
          const response = await axiosInstance.get(`/map/${mapConfig.id}/json`);
          setVersions(response.data);

          // Optionally select the active version by default
          const activeVersion = response.data.find((v: MapConfigJsonType) => v.active);
          if (activeVersion) {
            setSelectedVersion(activeVersion);
          }
        } catch (error) {
          console.error("Error fetching versions:", error);
          // You might want to add toast notification here
        }
      }
    };

    fetchVersions();
  }, [mapConfig?.id]); // Re-fetch when mapConfig.id changes

  const refreshVersions = async () => {
    if (!mapConfig?.id) return;

    try {
      const response = await axiosInstance.get(`/map/${mapConfig.id}/json`);
      setVersions(response.data);
    } catch (error) {
      console.error("Error refreshing versions:", error);
      // You might want to add toast notification here
    }
  };

  const handleSaveDraft = async () => {
    try {
      if (!mapConfig) return;

      const draftData = {
        ...mapConfig,
        published: false,
        version: mapConfig.version + 1,
        version_id: crypto.randomUUID(),
      };

      const response = await axiosInstance.post("/map", draftData);
      if (response.status === 201) {
        // Optionally update the local state with the new version
        setMapConfig(response.data);
        // You might want to add a toast notification here
      }
    } catch (error) {
      console.error("Error saving draft:", error);
      // Handle error (maybe show a toast notification)
    }
  };

  const handleDelete = async () => {
    try {
      if (!mapConfig) return;

      // Show confirmation dialog
      const isConfirmed = window.confirm(`Are you sure you want to delete "${mapConfig.name}"? This action cannot be undone.`);

      if (!isConfirmed) return;

      const response = await axiosInstance.delete(`/map/${mapConfig.id}`);
      if (response.status === 200) {
        // Navigate to the main page after successful deletion
        router.push("/");
      }
    } catch (error) {
      console.error("Error deleting map:", error);
      // Handle error (maybe show a toast notification)
    }
  };

  const handleVersionSelect = async (version: MapConfigJsonType) => {
    try {
      // If version is being set as active
      if (version.active && !selectedVersion?.active) {
        const response = await axiosInstance.put(`/map/${mapConfig?.id}/json`, {
          id: version.id,
          active: true,
        });

        // Refresh the versions list
        await refreshVersions();
      }

      // Set the selected version for editing
      setSelectedVersion(version);
    } catch (error) {
      console.error("Error selecting version:", error);
      // You might want to add toast notification here
    }
  };

  const handleVersionUpdate = (updatedJson: string) => {
    try {
      if (!selectedVersion) return;

      setSelectedVersion((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          json: updatedJson,
        };
      });
    } catch (error) {
      console.error("Error updating version:", error);
      // You might want to add toast notification here
    }
  };

  const handleVersionSave = async () => {
    try {
      if (!selectedVersion || !mapConfig) return;

      const response = await axiosInstance.post(`/map/${mapConfig.id}/json`, {
        parent_id: mapConfig.id,
        created_by: "current_user", // You'll want to get this from your auth context
        json: selectedVersion.json,
        active: false,
      });

      // Refresh the versions list
      await refreshVersions();

      // Select the newly created version
      setSelectedVersion(response.data);

      // You might want to add a success toast notification here
    } catch (error) {
      console.error("Error saving version:", error);
      // You might want to add an error toast notification here
    }
  };

  return (
    <div>
      {mapConfig ? (
        <>
          <div className="flex justify-end p-4">
            <button className="btn btn-secondary mr-2" onClick={handleSaveDraft}>
              Save Draft
            </button>
            <button
              className="btn btn-primary mr-2"
              onClick={() => {
                /* Implement publish */
              }}
            >
              Publish
            </button>
            <button className="btn btn-info mr-2" onClick={() => window.open(`https://${mapConfig.is_secured ? "opengis2" : "opengis"}.simcoe.ca?MAP_ID=${mapConfig.id}`, "_blank")}>
              Preview
            </button>
            <button className="btn btn-error" onClick={handleDelete}>
              Delete
            </button>
          </div>

          <MapConfig mapConfig={mapConfig} />
          <JsonContentList versions={versions} onSelect={handleVersionSelect} />
          {selectedVersion && <JsonContentEditor content={selectedVersion} onUpdate={handleVersionUpdate} onSave={handleVersionSave} />}
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

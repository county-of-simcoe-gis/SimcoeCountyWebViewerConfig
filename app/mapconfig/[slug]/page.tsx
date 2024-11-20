"use client";
import MapConfig from "@/components/MapConfig";
import JsonContentList from "@/components/JsonContentList";
import JsonContentEditor from "@/components/JsonContentEditor";
import { useSettingsStore } from "@/stores/settingsStore";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const [slug, setSlug] = useState<string | null>(null);
  const router = useRouter();

  const { mapConfig, versions, selectedVersion, fetchMapConfig, fetchVersions, saveDraft, deleteMap, selectVersion, updateVersion, saveVersion } = useSettingsStore();

  useEffect(() => {
    const fetchSlug = async () => {
      const resolvedParams = await params;
      setSlug(resolvedParams.slug);
    };
    fetchSlug();
  }, [params]);

  useEffect(() => {
    if (slug) {
      fetchMapConfig(slug);
    }
  }, [slug, fetchMapConfig]);

  useEffect(() => {
    if (mapConfig?.id) {
      fetchVersions();
    }
  }, [mapConfig?.id, fetchVersions]);

  const handleDelete = async () => {
    const success = await deleteMap();
    if (success) {
      router.push("/");
    }
  };

  return (
    <div>
      {mapConfig ? (
        <>
          <div className="flex justify-end p-4">
            <button className="btn btn-secondary mr-2" onClick={saveDraft}>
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
          <JsonContentList versions={versions} onSelect={selectVersion} />
          {selectedVersion && <JsonContentEditor />}
        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

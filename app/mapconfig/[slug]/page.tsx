"use client";
import { BiSolidLayer, BiPalette, BiWrench, BiMap, BiSearchAlt, BiCog } from "react-icons/bi";
import { FaDatabase } from "react-icons/fa";
import { VscJson } from "react-icons/vsc";
import { RiFileEditFill } from "react-icons/ri";
import styles from "./page.module.css";
import MapConfig from "@/components/MapConfig";
import JsonContentList from "@/components/JsonContentList";
import JsonContentEditor from "@/components/JsonContentEditor";
import { useSettingsStore } from "@/stores/settingsStore";
import React, { useEffect, useState } from "react";
import GeneralSettings from "@/components/GeneralSettings";
import SidebarSettings from "@/components/SidebarSettings";
import { MainSidebarItems, SidebarThemeComponent, SidebarToolComponent, BaseMapServices } from "@/interfaces/MapConfigDetails";
import ThemeSettings from "@/components/ThemeSettings";
import ToolSettings from "@/components/ToolSettings";
import BaseMapSettings from "@/components/BaseMapSettings";

interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const [slug, setSlug] = useState<string | null>(null);
  const router = useRouter();

  const { mapConfig, versions, selectedVersion, fetchMapConfig, fetchVersions, saveDraft, deleteMap, selectVersion, updateVersion, saveVersion } = useSettingsStore();
  const [selectedTab, setSelectedTab] = useState<string>("general");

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
  const id = slug;

  const [mapConfig, setMapConfig] = useState<MapConfigType | null>(null);
  const [editableConfig, setEditableConfig] = useState<MapConfigType | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        const response = await axiosInstance.get(`/map/${id}`);
        setMapConfig(response.data);
        setEditableConfig(response.data);
      }
    };
    fetchData();
  }, [id]);

  const handleConfigChangeGeneralSettings = (field: string, value: string | boolean) => {
    setEditableConfig((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleConfigChangeSidebarSettings = (field: string, value: MainSidebarItems) => {
    setEditableConfig((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleConfigChangeThemeSettings = (field: string, value: SidebarThemeComponent[]) => {
    setEditableConfig((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleConfigChangeToolSettings = (field: string, value: SidebarToolComponent[]) => {
    setEditableConfig((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleConfigChangeBaseMapSettings = (field: string, value: BaseMapServices) => {
    setEditableConfig((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <div className={styles.container}>
      <nav className={styles.sidebar}>
        <ul>
          <li onClick={() => setSelectedTab("general")}>
            <BiCog size={24} />
            <span>General</span>
          </li>
          <li onClick={() => setSelectedTab("sidebar")}>
            <BiSolidLayer size={24} />
            <span>Sidebar</span>
          </li>
          <li onClick={() => setSelectedTab("themes")}>
            <BiPalette size={24} />
            <span>Themes</span>
          </li>
          <li onClick={() => setSelectedTab("tools")}>
            <BiWrench size={24} />
            <span>Tools</span>
          </li>
          <li onClick={() => setSelectedTab("basemap")}>
            <BiMap size={24} />
            <span>BaseMap Services</span>
          </li>
          <li>
            <FaDatabase size={24} />
            <span>Map Sources</span>
          </li>
          <li>
            <BiSearchAlt size={24} />
            <span>Search Configuration</span>
          </li>
          <li>
            <VscJson size={24} />
            <span>View JSON Object</span>
          </li>
          <li>
            <RiFileEditFill size={24} />
            <span>Edit JSON Object</span>
          </li>
        </ul>
      </nav>
      <main className={styles.content}>
        {selectedTab === "general" && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>General Settings</h2>
            {mapConfig && editableConfig ? <GeneralSettings mapConfig={mapConfig} editableConfig={editableConfig} handleConfigChange={handleConfigChangeGeneralSettings} /> : <p>Loading...</p>}
          </div>
        )}

        {selectedTab === "sidebar" && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Sidebar Settings</h2>
            {editableConfig ? <SidebarSettings editableConfig={editableConfig} handleConfigChange={handleConfigChangeSidebarSettings} /> : <p>Loading...</p>}
          </div>
        )}

        {selectedTab === "themes" && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Theme Settings</h2>
            {editableConfig ? <ThemeSettings editableConfig={editableConfig} handleConfigChange={handleConfigChangeThemeSettings} /> : <p>Loading...</p>}
          </div>
        )}

        {selectedTab === "tools" && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Tool Settings</h2>
            {editableConfig ? <ToolSettings editableConfig={editableConfig} handleConfigChange={handleConfigChangeToolSettings} /> : <p>Loading...</p>}
          </div>
        )}

        {selectedTab === "basemap" && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>BaseMap Services</h2>
            {editableConfig ? <BaseMapSettings editableConfig={editableConfig} handleConfigChange={handleConfigChangeBaseMapSettings} /> : <p>Loading...</p>}
          </div>
        )}

        <div className={`${styles.section} ${styles.mapConfigSection}`}>
          <h2 className={styles.sectionTitle}>Map Configuration</h2>
          {mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}
        </div>
      </main>
    </div>
  );
}

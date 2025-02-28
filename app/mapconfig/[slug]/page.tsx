"use client";
import { FaCog, FaDatabase, FaSearch, FaWrench, FaLayerGroup, FaPalette, FaFileAlt, FaMap, FaLock, FaFileCode, FaHistory } from "react-icons/fa";
import MapConfig from "@/components/MapConfig";
import VersionHistory from "@/components/VersionHistory";
import { useSettingsStore } from "@/stores/settingsStore";
import React, { useEffect, useState } from "react";
import GeneralSettings from "@/components/GeneralSettings";
import ThemeSettings from "@/components/ThemeSettings";
import ToolSettings from "@/components/ToolSettings";
import BaseMapSettings from "@/components/BaseMapSettings";
import SecuritySettings from "@/components/SecuritySettings";
import MyMapsSettings from "@/components/MyMapsSettings";
import SearchSettings from "@/components/SearchSettings";
import JSONEditor from "@/components/JSONEditor";
import JSONViewer from "@/components/JSONViewer";
import { useGlobalStore } from "@/stores/globalStore";
import LayerSettings from "@/components/LayerSettings";
import ReportsSettings from "@/components/ReportsSettings";
import { useSession } from "next-auth/react";

interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const { data: session } = useSession();
  const isAdmin = (session?.user?.roles as string[])?.includes("admin");
  const [slug, setSlug] = useState<string | null>(null);
  const { fetchMunicipalities } = useGlobalStore();

  // Prefetch data
  useEffect(() => {
    fetchMunicipalities();
  }, [fetchMunicipalities]);

  const {
    mapConfig,
    versions,
    selectedVersion,
    fetchMapConfig,
    fetchVersions,
    settings,
    selectVersion,
    fetchDefaultTemplate,
    fetchSearchCategories,
    searchCategories,
    defaultTemplate,
    handleChange,
    updateSelectedVersion,
    changedTabs,
  } = useSettingsStore();
  const [selectedTab, setSelectedTab] = useState<string>("versions");
  useEffect(() => {
    if (!defaultTemplate) fetchDefaultTemplate();
    if (searchCategories.length <= 0) fetchSearchCategories();
  }, []);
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

  const handleJsonUpdate = (json: string) => {
    if (selectedVersion) {
      selectedVersion.json = json;
      updateSelectedVersion(JSON.stringify(json));
    }
  };

  const getTabStyle = (tabName: string) => {
    const baseStyle = "flex items-center p-2 rounded cursor-pointer";
    const isSelected = selectedTab === tabName;
    return `${baseStyle} ${isSelected ? "bg-base-200 font-bold" : "hover:bg-base-200"}`;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="bg-base-200 p-4">{mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}</div>
      <div className="flex flex-row flex-grow">
        <nav className="w-64 bg-base-100 p-4 border-r border-base-300">
          <ul>
            <li onClick={() => setSelectedTab("general")} className={getTabStyle("general")}>
              <FaCog size={24} />
              <span className="ml-2">General</span>
              {changedTabs.has("General") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("layers")} className={getTabStyle("layers")}>
              <FaDatabase size={24} />
              <span className="ml-2">Layers</span>
              {changedTabs.has("Layers") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("search")} className={getTabStyle("search")}>
              <FaSearch size={24} />
              <span className="ml-2">Search</span>
              {changedTabs.has("Search") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("tools")} className={getTabStyle("tools")}>
              <FaWrench size={24} />
              <span className="ml-2">Tools</span>
              {changedTabs.has("Tools") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("mymaps")} className={getTabStyle("mymaps")}>
              <FaLayerGroup size={24} />
              <span className="ml-2">My Maps</span>
              {changedTabs.has("MyMaps") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("themes")} className={getTabStyle("themes")}>
              <FaPalette size={24} />
              <span className="ml-2">Themes</span>
              {changedTabs.has("Themes") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("reports")} className={getTabStyle("reports")}>
              <FaFileAlt size={24} />
              <span className="ml-2">Reports</span>
              {changedTabs.has("Reports") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("basemap")} className={getTabStyle("basemap")}>
              <FaMap size={24} />
              <span className="ml-2">BaseMap</span>
              {changedTabs.has("Basemap") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            <li onClick={() => setSelectedTab("security")} className={getTabStyle("security")}>
              <FaLock size={24} />
              <span className="ml-2">Security</span>
              {changedTabs.has("Security") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
            {isAdmin && (
              <>
                <li onClick={() => setSelectedTab("viewJson")} className={getTabStyle("viewJson")}>
                  <FaFileCode size={24} />
                  <span className="ml-2">View JSON Object</span>
                </li>
                <li onClick={() => setSelectedTab("editJson")} className={getTabStyle("editJson")}>
                  <FaFileAlt size={24} />
                  <span className="ml-2">Edit JSON Object</span>
                </li>
              </>
            )}
            <li onClick={() => setSelectedTab("versions")} className={getTabStyle("versions")}>
              <FaHistory size={24} />
              <span className="ml-2">Versions</span>
              {changedTabs.has("versions") && (
                <span className="ml-auto text-warning" title="Changes have been made to this tab">
                  *
                </span>
              )}
            </li>
          </ul>
        </nav>

        <div className="flex-grow p-4 bg-base-100">
          {selectedTab === "general" && (
            <div className="section">
              <h2 className="text-xl font-semibold">General Settings</h2>
              {selectedVersion ? <GeneralSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "versions" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Version History</h2>
              {versions ? <VersionHistory versions={versions} onSelect={selectVersion} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "search" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Search Settings</h2>
              {selectedVersion ? <SearchSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "themes" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Theme Settings</h2>
              {selectedVersion ? <ThemeSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "tools" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Tool Settings</h2>
              {selectedVersion ? <ToolSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "basemap" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Basemap Services</h2>
              {selectedVersion ? <BaseMapSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "security" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Security Settings</h2>
              {selectedVersion ? <SecuritySettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "mymaps" && (
            <div className="section">
              <h2 className="text-xl font-semibold">My Maps Settings</h2>
              {selectedVersion && settings ? (
                <MyMapsSettings
                  settings={settings.MyMaps}
                  onSettingsChange={(newMyMapsSettings) => {
                    console.log("MyMapsSettings changed:", newMyMapsSettings);
                    const updatedSettings = { ...settings, MyMaps: newMyMapsSettings };
                    handleChange(updatedSettings);
                  }}
                />
              ) : (
                <p>Loading...</p>
              )}
            </div>
          )}
          {selectedTab === "reports" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Reports Settings</h2>
              {selectedVersion && settings ? <ReportsSettings settings={settings.Reports} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "layers" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Layer Settings</h2>
              {selectedVersion ? <LayerSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "viewJson" && (
            <div className="section">
              <h2 className="text-xl font-semibold">View JSON</h2>
              {selectedVersion ? <JSONViewer json={selectedVersion.json} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "editJson" && (
            <div className="section">
              <h2 className="text-xl font-semibold">JSON Editor</h2>
              {selectedVersion ? <JSONEditor json={selectedVersion.json} onUpdate={handleJsonUpdate} /> : <p>Loading...</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

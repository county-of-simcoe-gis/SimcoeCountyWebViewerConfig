"use client";
import { FaCog, FaDatabase, FaSearch, FaWrench, FaLayerGroup, FaPalette, FaFileAlt, FaMap, FaLock, FaFileCode, FaHistory } from "react-icons/fa";
import MapConfig from "@/components/MapConfig";
import JsonContentList from "@/components/JsonContentList";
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

import LayerSettings from "@/components/LayerSettings";
import ReportsSettings from "@/components/ReportsSettings";
interface Params {
  params: Promise<{ slug: string }>;
}

export default function Page({ params }: Params) {
  const [slug, setSlug] = useState<string | null>(null);

  const { mapConfig, versions, selectedVersion, fetchMapConfig, fetchVersions, saveDraft, deleteMap, selectVersion, updateVersion, saveVersion } = useSettingsStore();
  const [selectedTab, setSelectedTab] = useState<string>("versions");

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
    <div className="flex flex-col min-h-screen">
      <div className="bg-base-200 p-4">
        <h2 className="text-2xl font-bold">Map Configuration</h2>
        {mapConfig ? <MapConfig mapConfig={mapConfig} /> : <p>Loading...</p>}
      </div>

      <div className="flex flex-row flex-grow">
        <nav className="w-64 bg-base-100 p-4 border-r border-base-300">
          <ul>
            <li onClick={() => setSelectedTab("general")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "general" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaCog size={24} />
              <span className="ml-2">General</span>
            </li>
            <li onClick={() => setSelectedTab("layers")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "layers" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaDatabase size={24} />
              <span className="ml-2">Layers</span>
            </li>
            <li onClick={() => setSelectedTab("search")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "search" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaSearch size={24} />
              <span className="ml-2">Search</span>
            </li>
            <li onClick={() => setSelectedTab("tools")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "tools" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaWrench size={24} />
              <span className="ml-2">Tools</span>
            </li>
            <li onClick={() => setSelectedTab("mymaps")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "sidebar" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaLayerGroup size={24} />
              <span className="ml-2">My Maps</span>
            </li>
            <li onClick={() => setSelectedTab("themes")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "themes" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaPalette size={24} />
              <span className="ml-2">Themes</span>
            </li>
            <li onClick={() => setSelectedTab("reports")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "reports" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaFileAlt size={24} />
              <span className="ml-2">Reports</span>
            </li>
            <li onClick={() => setSelectedTab("basemap")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "basemap" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaMap size={24} />
              <span className="ml-2">BaseMap</span>
            </li>
            <li onClick={() => setSelectedTab("security")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "security" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaLock size={24} />
              <span className="ml-2">Security</span>
            </li>
            <li onClick={() => setSelectedTab("viewJson")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "viewJson" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaFileCode size={24} />
              <span className="ml-2">View JSON Object</span>
            </li>
            <li onClick={() => setSelectedTab("editJson")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "editJson" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaFileAlt size={24} />
              <span className="ml-2">Edit JSON Object</span>
            </li>
            <li onClick={() => setSelectedTab("versions")} className={`flex items-center p-2 rounded cursor-pointer ${selectedTab === "versions" ? "bg-base-200 font-bold" : "hover:bg-base-200"}`}>
              <FaHistory size={24} />
              <span className="ml-2">Versions</span>
            </li>
          </ul>
        </nav>

        <div className="flex-grow p-4 bg-base-100">
          {selectedTab === "general" && (
            <div className="section">
              <h2 className="text-xl font-semibold">General Settings</h2>
              {selectedVersion ? <GeneralSettings mapConfig={selectVersion} editableConfig={selectVersion} handleConfigChange={() => {}} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "versions" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Version History</h2>
              {versions ? <JsonContentList versions={versions} onSelect={selectVersion} /> : <p>Loading...</p>}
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
              {selectedVersion ? <ThemeSettings editableConfig={selectedVersion} handleConfigChange={() => {}} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "tools" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Tool Settings</h2>
              {selectedVersion ? <ToolSettings editableConfig={selectedVersion} handleConfigChange={() => {}} /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "basemap" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Basemap Services</h2>
              {selectedVersion ? <BaseMapSettings editableConfig={selectedVersion} handleConfigChange={() => {}} /> : <p>Loading...</p>}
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
              {selectedVersion ? <MyMapsSettings /> : <p>Loading...</p>}
            </div>
          )}
          {selectedTab === "reports" && (
            <div className="section">
              <h2 className="text-xl font-semibold">Reports Settings</h2>
              {selectedVersion ? <ReportsSettings /> : <p>Loading...</p>}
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
              <h2 className="text-xl font-semibold">Reports Settings</h2>
              {selectedVersion ? <JSONEditor json={selectedVersion.json} /> : <p>Loading...</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

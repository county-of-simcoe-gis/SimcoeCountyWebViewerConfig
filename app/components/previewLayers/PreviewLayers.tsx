import React, { useState, useEffect } from "react";
import * as TOCHelpers from "./TOCHelpers.js";
import { LayerSourceType } from "@/interfaces/LayerSourceType";
import { FaPaperclip } from "react-icons/fa";
import { FaFolder, FaFolderOpen, FaLock } from "react-icons/fa";
import { BsInfoCircleFill } from "react-icons/bs";
import { TbDownload } from "react-icons/tb";

// Removed unused OLLayer interface

interface PreviewLayersProps {
  sources: LayerSourceType[];
  isReset?: boolean;
  tocType?: "FOLDER" | "LIST";
}

// Simple type definition for OpenLayers layer without the full dependency

// Simplified interfaces for TOC structures - focus on display properties only
interface TOCLayer {
  name: string;
  tocDisplayName?: string;
  displayName?: string;
  visible?: boolean;
  liveLayer?: boolean;
  secured?: boolean;
  userLayer?: boolean;
  hasAttachments?: boolean;
  canDownload?: boolean;
  showLegend?: boolean;
  group?: string;
}

interface TOCGroup {
  value: string;
  label: string;
  layers: TOCLayer[];
  visible?: boolean;
  panelOpen?: boolean;
  primary?: boolean;
  secured?: boolean;
  red?: boolean;
}

interface TOCResult {
  groups: TOCGroup[];
  defaultGroupName?: string;
}

// Component for displaying individual layer items
const LayerItem: React.FC<{
  layerInfo: TOCLayer;
  isDefaultVisible: boolean;
}> = ({ layerInfo, isDefaultVisible }) => {
  const containerClassName = `flex items-center p-2 border-b border-gray-200 hover:bg-gray-50`;

  return (
    <div className="relative">
      <div className={containerClassName}>
        <div className="flex items-center flex-1">
          <input id={`layer-checkbox-${layerInfo.name}`} type="checkbox" className="mr-2 h-4 w-4 text-blue-600" checked={layerInfo.visible} readOnly />
          <label
            htmlFor={`layer-checkbox-${layerInfo.name}`}
            className={`text-sm font-medium cursor-pointer truncate flex-1 ${isDefaultVisible ? "font-bold" : ""}`}
            title={`${layerInfo.tocDisplayName || layerInfo.displayName || layerInfo.name}${isDefaultVisible ? " (Visible by default)" : ""}`}
          >
            {layerInfo.tocDisplayName || layerInfo.displayName || layerInfo.name}
          </label>
        </div>

        {/* Icons for layer properties */}
        <div className="flex items-center">
          {layerInfo.liveLayer && (
            <div className="ml-1" title="Interactive Layer">
              <BsInfoCircleFill className="h-4 w-4 text-blue-500" />
            </div>
          )}

          {layerInfo.hasAttachments && (
            <div className="ml-1" title="Has Attachments">
              <FaPaperclip className="h-4 w-4 text-gray-500" />
            </div>
          )}

          {layerInfo.secured && (
            <div className="ml-1" title="Secured Layer">
              <FaLock className="h-4 w-4 text-yellow-500" />
            </div>
          )}

          {layerInfo.canDownload && (
            <div className="ml-1" title="Available for Download">
              <TbDownload className="h-4 w-4 text-green-600" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Group component for displaying a group of layers
const LayerGroup: React.FC<{
  group: TOCGroup;
  visibleLayers: Set<string>;
  tocType: "FOLDER" | "LIST";
}> = ({ group, visibleLayers, tocType }) => {
  const [expanded, setExpanded] = useState(group.panelOpen !== false);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  const layerCount = group.layers.length;
  const isSecuredGroup = group.secured;
  const isPrimaryGroup = group.primary;
  const redFolder = group.red;

  return (
    <div className={`mb-4 border rounded-md overflow-hidden ${isPrimaryGroup ? "border-blue-400" : isSecuredGroup ? "border-yellow-400" : "border-gray-200"}`}>
      <div className={`flex items-center p-3 cursor-pointer ${isPrimaryGroup ? "bg-blue-50" : isSecuredGroup ? "bg-yellow-50" : "bg-gray-100"}`} onClick={toggleExpanded}>
        <div
          className="mr-2"
          onClick={(e) => {
            e.stopPropagation();
            toggleExpanded();
          }}
        >
          {tocType === "FOLDER" ? (
            expanded ? (
              <FaFolderOpen className={redFolder ? "text-red-600" : "text-gray-600"} />
            ) : (
              <FaFolder className={redFolder ? "text-red-600" : "text-gray-600"} />
            )
          ) : expanded ? (
            <span className="text-sm font-bold">-</span>
          ) : (
            <span className="text-sm font-bold">+</span>
          )}
        </div>

        <span className="font-medium flex-1">{group.label}</span>

        <div className="text-xs text-gray-500 px-2 py-1 bg-white rounded-full">
          {layerCount} layer{layerCount !== 1 ? "s" : ""}
        </div>

        {isSecuredGroup && (
          <div className="ml-2" title="Secured Group">
            <FaLock className="h-4 w-4 text-yellow-500" />
          </div>
        )}
      </div>

      {expanded && group.layers && group.layers.length > 0 && (
        <div>
          {group.layers.map((layer) => (
            <LayerItem key={layer.name} layerInfo={layer} isDefaultVisible={visibleLayers.has(layer.name)} />
          ))}
        </div>
      )}
    </div>
  );
};

const PreviewLayers: React.FC<PreviewLayersProps> = ({ sources, isReset = false, tocType = "LIST" }) => {
  const [groups, setGroups] = useState<TOCGroup[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Set up minimal configuration for TOCHelpers to work

    try {
      // // Set a timeout to prevent getting stuck indefinitely
      // const timeoutId = setTimeout(() => {
      //   console.warn("Preview layer loading timed out after 30 seconds");
      //   if (!groups) {
      //     setGroups([]);
      //   }
      // }, 30000); // 30 seconds timeout

      let allGroups: TOCGroup[] = [];

      TOCHelpers.getMap(sources, tocType, (result: TOCResult) => {
        console.log("result", result);
        if (result && result.groups) {
          allGroups = [...allGroups, ...result.groups];
          setGroups(allGroups);
        } else {
          setError("Failed to load layer preview");
          setGroups([]);
        }
      });
    } catch (err) {
      console.error("Error loading preview layers:", err);
      setError("Failed to load layer preview");
      setGroups([]);
    }
  }, [sources, isReset, tocType]);

  if (error) return <div className="text-red-500">{error}</div>;
  if (!groups) return <div className="text-gray-500">Loading preview...</div>;
  if (groups.length === 0)
    return (
      <div className="text-gray-500 p-4 border border-gray-200 rounded-md">
        <p className="font-semibold mb-2">No layers found in these sources</p>
        <p className="text-sm mb-2">Possible reasons:</p>
        <ul className="text-sm list-disc pl-5 space-y-1">
          <li>Services are unreachable or requiring authentication</li>
          <li>The URL format may be incorrect</li>
          <li>The services might be temporarily down</li>
        </ul>
        <p className="text-sm mt-2">Try refreshing the page or checking the service URLs.</p>
      </div>
    );

  const totalLayerCount = groups.reduce((total, group) => total + (group.layers?.length || 0), 0);

  return (
    <div className="preview-layers">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Map Layer Preview</h3>
        <div className="flex items-center">
          <div className="text-sm text-gray-600 mr-4">
            {totalLayerCount} total layer{totalLayerCount !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-gray-50 rounded border border-gray-200 text-sm">
        <div className="flex items-center">
          <span className="font-bold mr-2">Legend:</span>
          <div className="flex items-center ml-3">
            <FaLock className="h-3 w-3 text-yellow-500 mr-1" />
            <span>Secured</span>
          </div>
          <div className="flex items-center ml-3">
            <BsInfoCircleFill className="h-3 w-3 text-blue-500 mr-1" />
            <span>Interactive</span>
          </div>
          <div className="flex items-center ml-3">
            <FaPaperclip className="h-3 w-3 text-gray-500 mr-1" />
            <span>Attachments</span>
          </div>
          <div className="flex items-center ml-3">
            <TbDownload className="h-3 w-3 text-green-600 mr-1" />
            <span>Downloadable</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {groups.map((group) => (
          <LayerGroup key={group.value} group={group} tocType={tocType} visibleLayers={new Set(group.layers.map((layer) => layer.name))} />
        ))}
      </div>
    </div>
  );
};

export default PreviewLayers;

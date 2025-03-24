import React from "react";
import { LayerSourceType } from "@/interfaces/LayerSourceType";
import dynamic from "next/dynamic";

interface PreviewLayersProps {
  sources: LayerSourceType[];
  isReset?: boolean;
  tocType?: "FOLDER" | "LIST";
}

// Make a client-side only version of the component using dynamic import
// The 'as React.ComponentType<PreviewLayersProps>' helps TypeScript understand the prop types
const ClientSidePreviewLayers = dynamic(() => import("./PreviewLayersClient"), {
  ssr: false,
  loading: () => <div className="text-gray-500">Loading preview...</div>,
}) as React.ComponentType<PreviewLayersProps>;

const PreviewLayers: React.FC<PreviewLayersProps> = ({ sources, isReset = false, tocType = "LIST" }) => {
  // Pass all props to the client-side component
  return <ClientSidePreviewLayers sources={sources} isReset={isReset} tocType={tocType} />;
};

export default PreviewLayers;

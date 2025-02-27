interface ToggleLayer {
  serverUrl: string;
  layerName: string;
  displayName: string;
  clickable: boolean;
  legendStyleName: string;
  visible: boolean;
  zIndex: number;
  expanded: boolean;
  description: string;
}

interface CommercialRealEstate {
  incentiveWfsUrl?: string;
  polygonLayerName?: string;
  pointLayerName?: string;
  geoserverUrl?: string;
  toggleLayers?: ToggleLayer[];
}

export type ThemeCommercialRealEstateType = CommercialRealEstate; 
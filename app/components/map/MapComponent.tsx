"use client";

import { Map as MapControl, View } from "ol";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";

import { register } from "ol/proj/proj4";
import VectorSource from "ol/source/Vector";
import proj4 from "proj4";
import { useEffect, useRef, useState, useCallback } from "react";
import { LayerConfig } from "@/interfaces/Map";
import { createLayer, createPointLayer } from "@/components/map/layerHelper";
import { mapConfig } from "@/components/map/mapConfig";

// REGISTER CUSTOM PROJECTIONS
proj4.defs([["EPSG:26917", "+proj=utm +zone=17 +ellps=GRS80 +datum=NAD83 +units=m +no_defs "]]);
register(proj4);

interface MapProps {
  centerCoordinates?: [number, number];
  zoom?: number;
  onUpdateView?: (coordnates: [number, number], zoom: number) => void;
}

const MapComponent: React.FC<MapProps> = ({ centerCoordinates, zoom, onUpdateView }) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [map, setMap] = useState<MapControl | null>(null);
  const [pointSource, setPointSource] = useState(new VectorSource()); // eslint-disable-line @typescript-eslint/no-unused-vars
  // const [selectedFeatures, setSelectedFeatures] = useState<Feature[]>([]);
  // const [popupCoordinate, setPopupCoordinate] = useState<Coordinate | undefined>(undefined);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleMove = useCallback(() => {
    if (!map) return;
    const currentCenter = map.getView().getCenter() as [number, number];
    const currentZoom = Math.round(map.getView().getZoom() ?? mapConfig.zoom);
    if (onUpdateView) onUpdateView(currentCenter, currentZoom);
  }, [map, onUpdateView]);

  // Add effect to set up zoom listener
  useEffect(() => {
    if (!map) return;

    map.on("moveend", handleMove);

    return () => {
      map.un("moveend", handleMove);
    };
  }, [map, handleMove]);

  useEffect(() => {
    if (isLoaded) {
      // @ts-expect-error - Layer creation may return null which is filtered out by Boolean
      Promise.all(mapConfig.layers.map((layer: LayerConfig) => createLayer(layer)).filter(Boolean)).then((layers) => {
        const points = createPointLayer(pointSource);
        points.setProperties({ name: "Points" });
        points.setZIndex(100);
        const newMap = new MapControl({
          target: mapRef.current!,
          layers: [points, ...layers.filter((layer) => layer !== null)],
          view: new View({
            center: mapConfig.center,
            zoom: mapConfig.zoom,
          }),
        });
        // Add Layer Switcher
        // Added as a dynamic import to prevent build issue with ol-layerswither package in Next.js
        if (typeof window !== "undefined") {
          // Check if window is defined to prevent build error
          import("ol-layerswitcher").then(({ default: LayerSwitcher }) => {
            const layerSwitcher = new LayerSwitcher({
              startActive: false,
              activationMode: "click",
              tipLabel: "Layers", // Optional label for button
              groupSelectStyle: "children", // Can be 'children' [default], 'group' or 'none'
              collapseTipLabel: "Collapse layers",
            });
            newMap.on("click", (event) => handleMapClick(event, newMap));
            newMap.addControl(layerSwitcher);
          });
        }
        setMap(newMap);
      });
    }

    return () => {
      if (map) {
        map.setTarget(undefined); // Cleanup the map on unmount
      }
    };
  }, [isLoaded]);

  useEffect(() => {
    // Wait for map to be loaded
    if (!map || !pointSource || !centerCoordinates) {
      return;
    }

    pointSource.clear();
    const feature = new Feature({
      geometry: new Point(centerCoordinates),
    });

    pointSource.addFeatures([feature]);
  }, [centerCoordinates, map]);

  useEffect(() => {
    if (!map) return;
    if (zoom) map.getView().setZoom(zoom);
  }, [zoom, map]);
  useEffect(() => {
    if (!map) return;
    console.log(centerCoordinates);
    if (centerCoordinates) {
      const size = map.getSize() ?? [0, 0];
      map.getView().centerOn(centerCoordinates, size, [size[0] / 2, size[1] / 2]);
    }
  }, [centerCoordinates, map]);

  const handleMapClick = (event: import("ol/MapBrowserEvent").default<KeyboardEvent | WheelEvent | PointerEvent>, map: MapControl) => {
    const currentCoordinate = map.getCoordinateFromPixel(event.pixel);
    pointSource.clear();
    const feature = new Feature({
      geometry: new Point(currentCoordinate),
    });
    pointSource.addFeatures([feature]);
    map.getView().animate({ center: currentCoordinate });
  };

  return (
    <div className="map-container h-full w-full relative">
      <div ref={mapRef} className="h-full w-full" role="region" aria-label="Map" />
    </div>
  );
};

export default MapComponent;

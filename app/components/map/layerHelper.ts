import axios from "axios";
import { stylefunction } from "ol-mapbox-style";
import Collection from "ol/Collection";
import Feature from "ol/Feature";
import { FeatureLike } from "ol/Feature"; // eslint-disable-line @typescript-eslint/no-unused-vars
import { Geometry } from "ol/geom";
import { MVT, WMTSCapabilities } from "ol/format.js";
import { Image as ImageLayer, Group as LayerGroup } from "ol/layer";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorTileLayer from "ol/layer/VectorTile";
import RenderFeature from "ol/render/Feature"; // eslint-disable-line @typescript-eslint/no-unused-vars
import Cluster from "ol/source/Cluster";
import ImageWMS from "ol/source/ImageWMS";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import VectorTileSource from "ol/source/VectorTile";
import WMTS, { optionsFromCapabilities } from "ol/source/WMTS";
import XYZ from "ol/source/XYZ";
import { Fill, Icon, Stroke, Style, Text } from "ol/style";
import { LayerConfig } from "../../interfaces/Map";

interface StyleCache {
  [key: number]: Style;
}

interface MapboxGLStyle {
  sprite: string;
  // Add other properties if needed
}

export const createLayer = (layerConfig: LayerConfig): ImageLayer<ImageWMS> | TileLayer<XYZ | WMTS | OSM> | Promise<TileLayer<WMTS | OSM>> | VectorTileLayer | LayerGroup => {
  switch (layerConfig.sourceType) {
    case "XYZ":
      const xyzTileLayer = new TileLayer({
        visible: layerConfig.visible,
        source: new XYZ({
          url: layerConfig.url,
          crossOrigin: "anonymous",
        }),
      });
      xyzTileLayer.set("title", layerConfig.layerName);
      xyzTileLayer.set("type", layerConfig.group || "children");
      return xyzTileLayer;
    case "WMTS":
      const parser = new WMTSCapabilities();
      const fetchCapabilities = axios
        .get(layerConfig.url)
        .then((response) => response.data)
        .then((text) => {
          const result = parser.read(text);
          const options = optionsFromCapabilities(result, {
            layer: layerConfig.layer,
            matrixSet: layerConfig.matrixSet || "EPSG:3857",
          });

          const tileLayer = new TileLayer({
            source: options ? new WMTS(options) : new OSM(),
            visible: layerConfig.visible,
          });
          tileLayer.set("title", layerConfig.layerName);
          tileLayer.set("type", layerConfig.group || "children");
          return tileLayer;
        });
      return fetchCapabilities;
    case "ImageWMS":
      const imageLayer = new ImageLayer({
        visible: layerConfig.visible,
        source: new ImageWMS({
          url: layerConfig.url,
          params: {
            VERSION: "1.3.0",
            LAYERS: layerConfig.layer,
            cql_filter: null,
          },
          ratio: 1,
          hidpi: false,
          serverType: "geoserver",
          crossOrigin: "anonymous",
        }),
      });
      imageLayer.set("title", layerConfig.layerName);
      imageLayer.set("type", layerConfig.group || "children");
      return imageLayer;

    case "VectorTile":
      const rootPath = layerConfig.rootPath !== undefined ? layerConfig.rootPath : null;
      const spritePath = layerConfig.spritePath !== undefined ? layerConfig.spritePath : null;
      const pngPath = layerConfig.pngPath !== undefined ? layerConfig.pngPath : null;
      const minZoom = layerConfig.minZoom !== undefined ? layerConfig.minZoom : null;
      const maxZoom = layerConfig.maxZoom !== undefined ? layerConfig.maxZoom : null;

      const vectorTileLayer = new VectorTileLayer({
        source: new VectorTileSource({
          format: new MVT(),
          url: layerConfig.url + "/tile/{z}/{y}/{x}.pbf",
          minZoom: minZoom || undefined,
          maxZoom: maxZoom || undefined,
        }),
        renderMode: "hybrid",
        declutter: true,
        visible: layerConfig.visible,
      });
      vectorTileLayer.set("title", layerConfig.layerName);
      vectorTileLayer.set("type", layerConfig.group || "children");
      if (rootPath) {
        axios
          .get(rootPath)
          .then((response) => response.data)
          .then((glStyle: MapboxGLStyle) => {
            axios
              .get(spritePath || `${glStyle.sprite}.json`)
              .then((response) => response.data)
              .then((spriteData: Record<string, unknown>) => {
                stylefunction(vectorTileLayer, glStyle, "esri", undefined, spriteData, pngPath || `${glStyle.sprite}.png`);
              });
          });
      }

      return vectorTileLayer;

    case "LayerGroup":
      const layers = layerConfig.layers || [];
      const layerGroup = new LayerGroup({
        // @ts-expect-error createLayer returns a union type that Collection has trouble inferring
        layers: new Collection(layers.map((layer: LayerConfig) => createLayer(layer)).filter(Boolean)) || [],
        visible: layerConfig.visible,
      });
      layerGroup.set("title", layerConfig.layerName);
      layerGroup.set("type", layerConfig.group || "children");
      layerGroup.set("combine", layerConfig.combine === undefined ? true : layerConfig.combine);
      return layerGroup;
    case "OSM":
      const osmTileLayer = new TileLayer({
        source: new OSM(),
        visible: layerConfig.visible,
      });
      osmTileLayer.set("title", layerConfig.layerName);
      osmTileLayer.set("type", layerConfig.group || "children");
      return osmTileLayer;
    default:
      throw new Error(`Unknown source type`);
  }
};

export const createPointLayer = (pointSource: VectorSource) => {
  const styleCache: StyleCache = {};
  return new VectorLayer({
    source: new Cluster({
      distance: 10,
      minDistance: 20,
      source: pointSource,
    }),
    style: (feature: FeatureLike): Style => {
      const clusterFeature = feature as Feature<Geometry>;
      const size = clusterFeature.get("features").length;

      if (size === 1) {
        return new Style({
          image: new Icon({
            src: "/images/marker.svg",
            color: "#E78080",
            scale: 1.5,
            anchor: [0.5, 1], // Anchor at the bottom center
          }),
          text: new Text({
            text: "",
            offsetY: -20, // Adjust the offset to position the text on the icon
            scale: 1,
            stroke: new Stroke({
              width: 1,
              color: "#000",
            }),
            fill: new Fill({
              color: "#fff",
            }),
          }),
        });
      }

      let style = styleCache[size];
      if (!style) {
        style = new Style({
          image: new Icon({
            src: "/images/marker.svg",
            color: "#e7e280",

            scale: 1.5,
            anchor: [0.5, 1], // Anchor at the bottom center
          }),
          text: new Text({
            text: size.toString(),
            scale: 1.5,
            offsetY: -20, // Adjust the offset to position the text on the icon
            stroke: new Stroke({
              width: 1,
              color: "#eee",
            }),
            fill: new Fill({
              color: "#fff",
            }),
          }),
        });
        styleCache[size] = style;
      }
      return style;
    },
    renderBuffer: 150,
  });
};

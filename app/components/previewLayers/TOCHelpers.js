import * as helpers from "./helpers";
import { LayerHelpers, OL_DATA_TYPES } from "./OLHelpers";
import { get } from "./api";
import { WMSCapabilities } from "ol/format.js";
import { resolveFolderColor } from "../../lib/folderColor";

// INDEX WHERE THE TOC LAYERS SHOULD START DRAWING AT
const layerIndexStart = 100;
const defaultGroupFromConfig = "All_Layers_Public";

export function makeGroup(options, callback = undefined) {
  const groupObj = {
    value: options.value !== undefined ? options.value : helpers.getUID(),
    label: options.label,
    defaultGroup: options.defaultGroup,
    url: options.url,
    prefix: options.prefix,
    visibleLayers: options.visibleLayers,
    wmsGroupUrl: options.wmsGroupUrl,
    customRestUrl: options.customGroupUrl,
    layers: options.layers !== undefined ? options.layers : [],
  };
  if (callback === undefined) return groupObj;
  else callback(groupObj);
}

export function makeLayer(
  layerName,
  layerId = helpers.getUID(),
  group,
  layerIndex = 0,
  visible = false,
  opacity = 1,
  layer,
  minScale = 0,
  maxScale = 100000000000,
  liveLayer = false,
  styleUrl = "",
  callback,
) {
  let newLayer = layer;

  newLayer.setProperties({
    name: layerId,
    tocDisplayName: layerName,
    displayName: layerName,
    minScale: minScale,
    maxScale: maxScale,
  });
  newLayer.setZIndex(layerIndex);

  let userLayer = newLayer.get("userLayer");
  if (userLayer === undefined) userLayer = false;
  const returnLayer = {
    name: layerId,
    displayName: layerName,
    tocDisplayName: layerName,
    styleUrl: styleUrl,
    height: 30, // HEIGHT OF DOM ROW FOR AUTOSIZER
    drawIndex: layerIndex, // INDEX USED BY VIRTUAL LIST
    index: layerIndex, // INDEX USED BY VIRTUAL LIST
    showLegend: false, // SHOW LEGEND USING PLUS-MINUS IN TOC
    legendHeight: -1, // HEIGHT OF IMAGE USED BY AUTOSIZER
    legendImage: null, // IMAGE DATA, STORED ONCE USER VIEWS LEGEND
    visible: visible, // LAYER VISIBLE IN MAP, UPDATED BY CHECKBOX
    layer: newLayer, // OL LAYER OBJECT
    metadataUrl: null, // ROOT LAYER INFO FROM GROUP END POINT
    opacity: opacity, // OPACITY OF LAYER
    minScale: minScale, //MinScaleDenominator from geoserver
    maxScale: maxScale, //MaxScaleDenominator from geoserver
    liveLayer: liveLayer, // LIVE LAYER FLAG
    groupName: group.label,
    group: group.value,
    userLayer: userLayer,
  };
  callback(returnLayer);
}

export async function getMap(sources, tocType, callback) {
  let layerGroups = undefined;
  const isReset = false;
  const urlType = "group";
  let default_group = defaultGroupFromConfig;
  var sourcesProcessed = 0;

  // Handle the case when there are no sources
  if (!sources || sources.length === 0) {
    callback({ groups: [], defaultGroupName: default_group });
    return;
  }

  sources.forEach((source) => {
    if (source.type === undefined || source.type === null || source.type === "") source["type"] = "geoserver"; //default to geoserver
    switch (source.type.toLowerCase()) {
      case "geoserver":
        getGroupsGC(source.layerUrl, source.urlType !== undefined ? source.urlType : urlType, isReset, tocType, source.secure, source.primary, (layerGroupConfig) => {
          if (source.group !== undefined) {
            if (layerGroupConfig.groups[0] !== undefined) {
              if (source.group.name !== undefined) layerGroupConfig.groups[0]["value"] = source.group.name;
              if (source.group.displayName !== undefined) layerGroupConfig.groups[0]["label"] = source.group.displayName;
              if (source.group.visibleLayers !== undefined) layerGroupConfig.groups[0]["visibleLayers"] = source.group.visibleLayers;
            }
          }
          if (!layerGroupConfig.groups) {
            sourcesProcessed++;
            return;
          }
          if (source.primary && default_group === undefined) default_group = layerGroupConfig.defaultLayerName;
          if (layerGroups === undefined) {
            layerGroups = layerGroupConfig.groups;
          } else {
            layerGroups = mergeGroups(layerGroups, layerGroupConfig.groups);
          }

          sourcesProcessed++;
          console.log("sourcesProcessed", sourcesProcessed, sources.length);

          if (sourcesProcessed >= sources.length) {
            console.log("layerGroups", layerGroups);

            callback({
              groups: layerGroups,
              defaultGroupName: default_group,
            });
          }
        });
        break;
      case "arcgis":
        getGroupsESRI(
          {
            url: source.layerUrl,
            tocType: tocType,
            isReset: isReset,
            requiresToken: source.secure || false,
            grouped: source.grouped || false,
            grouped_name: source.name || "",
            descriptionOverride: source.descriptionOverride || "",
            secured: source.secure || false,
            appToken: source.appToken || "",
            open: source.open || false,
            useRedFolder: source.useRedFolder || false,
            folderColor: source.folderColor,
            primary: source.primary || false,
            visibleLayers: source.visibleLayers || [],
          },
          (layerGroupConfig) => {
            if (!layerGroupConfig.groups) {
              sourcesProcessed++;
              callback({ groups: [], defaultGroupName: default_group });
              return;
            }
            if (source.primary && default_group === undefined) default_group = layerGroupConfig.defaultLayerName;
            if (layerGroups === undefined) {
              layerGroups = layerGroupConfig.groups;
            } else {
              layerGroups = mergeGroups(layerGroups, layerGroupConfig.groups);
            }
            sourcesProcessed++;
            console.log("sourcesProcessed", sourcesProcessed, sources.length);
            if (sourcesProcessed >= sources.length) {
              console.log("layerGroups", layerGroups);
              callback({
                groups: layerGroups,
                defaultGroupName: default_group,
              });
            }
          },
        );
        break;
      case "layer":
        const layerOptions = {
          url: source.layerUrl,
          secure: source.secure,
          type: source.type,
          groups: source.groups,
          layerType: source.layerType,
          sourceType: source.sourceType,
          source: source.source,
          name: source.name,
          layerName: source.layerName,
          tiled: source.tiled,
          visible: source.visible,
          projection: source.projection,
          index: source.index,
          legendUrl: source.legendUrl,
          labelField: source.labelField,
        };

        getSingleLayer(layerOptions, (layerGroupConfig) => {
          if (!layerGroupConfig.groups) {
            sourcesProcessed++;
            return;
          }
          if (layerGroups === undefined) {
            layerGroups = layerGroupConfig.groups;
          } else {
            layerGroups = mergeGroups(layerGroups, layerGroupConfig.groups);
          }
          if (source.primary && default_group === undefined) default_group = layerGroupConfig.defaultLayerName;

          sourcesProcessed++;
          console.log("sourcesProcessed", sourcesProcessed, sources.length);
          if (sourcesProcessed >= sources.length) {
            console.log("layerGroups", layerGroups);
            callback({
              groups: layerGroups,
              defaultGroupName: default_group,
            });
          }
        });
        break;
      default:
        sourcesProcessed++;
        if (sourcesProcessed >= sources.length && layerGroups) {
          callback({
            groups: layerGroups,
            defaultGroupName: default_group,
          });
        }
        break;
    }
  });
}

export function mergeGroupsTogether(group, groups, alphaSort = true) {
  groups.forEach((currentGroup) => {
    currentGroup.layers.forEach((currentLayer) => {
      let newLayer = Object.assign({}, currentLayer);
      newLayer.group = group.value;
      newLayer.groupName = group.label;
      var isDuplicateLayer = false;
      group.layers = group.layers.map((layer) => {
        if (newLayer.tocDisplayName === layer.tocDisplayName) {
          isDuplicateLayer = true;
          if ((newLayer.secured || newLayer.primary) && !group.primary) {
            return newLayer;
          } else {
            return layer;
          }
        } else {
          return layer;
        }
      });

      if (!isDuplicateLayer) group.layers.push(newLayer);
    });
  });

  if (alphaSort)
    group.layers = group.layers.sort((a, b) => {
      if (a.displayName < b.displayName) {
        return -1;
      } else if (a.displayName > b.displayName) {
        return 1;
      } else {
        return 0;
      }
    });

  //update index based on newly sorted layers
  let index = group.layers.length;
  group.layers = group.layers.map((layer) => {
    index--;
    layer.index = index;
    layer.drawIndex = index;
    return layer;
  });

  return group;
}

export function mergeGroups(originalGroups, newGroups, alphaSort = true) {
  newGroups.forEach((newGroup) => {
    var isDuplicateGroup = false;
    originalGroups = originalGroups.map((group) => {
      if (newGroup.label === group.label) {
        isDuplicateGroup = true;

        // Update group properties if new group is primary or secured
        if (newGroup.primary) group.primary = true;
        if (newGroup.secured) group.secured = true;

        newGroup.layers.forEach((newLayer) => {
          var isDuplicateLayer = false;
          group.layers = group.layers.map((layer) => {
            if (newLayer.tocDisplayName === layer.tocDisplayName) {
              isDuplicateLayer = true;
              // Prefer secured or primary layers over regular ones
              if ((newLayer.secured || newLayer.primary) && !group.primary) {
                newLayer.group = group.value;
                newLayer.groupName = group.label;
                return newLayer;
              } else {
                return layer;
              }
            } else {
              return layer;
            }
          });
          if (!isDuplicateLayer) {
            newLayer.group = group.value;
            newLayer.groupName = group.label;
            group.layers.push(newLayer);
          }
        });

        return group;
      } else {
        return group;
      }
    });
    if (!isDuplicateGroup) originalGroups.push(newGroup);
  });

  if (alphaSort)
    return originalGroups.sort((a, b) => {
      // Primary groups should be first
      if (a.primary && !b.primary) return -1;
      if (!a.primary && b.primary) return 1;

      // Then sort alphabetically by value
      if (a.value < b.value) {
        return -1;
      } else if (a.value > b.value) {
        return 1;
      } else {
        return 0;
      }
    });
  else return originalGroups;
}

// GET GROUPS FROM MAP SERVER
export function getGroupsESRI(options, callback) {
  const folderColor = resolveFolderColor(options);
  let defaultGroup = null;
  let groups = [];
  let groupsObj = {};
  const isGrouped = options.grouped ? true : false;
  let groupedLayer = { name: options.grouped_name, layers: [] };
  let getCapabilitiesOptions = { root_url: options.url, type: "rest", secured: options.secured };
  if (options.token) getCapabilitiesOptions["token"] = options.token;
  LayerHelpers.getCapabilities(getCapabilitiesOptions, (layers) => {
    if (layers.length === 0) {
      callback({ groups: groups, defaultGroupName: defaultGroup });
      return;
    }
    console.log("layers", layers);
    layers.forEach((layer) => {
      if (layer.subLayerIds === undefined && layer.subLayers.length === 0) {
        const layerOptions = parseESRIDescription(options.descriptionOverride || layer.description);
        let visible = options.visibleLayers ? (options.visibleLayers.indexOf(layer.name) === -1 ? false : true) : layer.defaultVisibility;
        layerOptions["id"] = layer.id;
        layerOptions["name"] = layer.name;
        layerOptions["minScale"] = layer.minScale;
        layerOptions["maxScale"] = layer.maxScale;
        layerOptions["defaultVisibility"] = visible;
        layerOptions["identifyTitleColumn"] = layer.displayField;
        layerOptions["opacity"] = 1 - (layer.drawingInfo === undefined || layer.drawingInfo.transparency === undefined ? 0 : layer.drawingInfo.transparency / 100);
        layerOptions["liveLayer"] = layerOptions.isLiveLayer;
        layerOptions["secured"] = options.secured;
        layerOptions["hasAttachments"] = layer.hasAttachments;

        layer["options"] = layerOptions;
        layer["visible"] = visible;
        if (!isGrouped)
          layerOptions.categories.forEach((category) => {
            category = category.replaceAll("_", " ");
            const groupValue = category === "All Layers" ? "opengis:all_layers" : category;
            const tmpGroupObj = {
              value: groupValue,
              label: category,
              url: options.url,
              secured: options.secured,
              primary: options.primary,
              folderColor,
              prefix: "",
              defaultGroup: false,
              visibleLayers: "",
              wmsGroupUrl: options.url,
              layers: [],
            };
            if (groupsObj[tmpGroupObj.value] === undefined) {
              tmpGroupObj.layers.push(layer);
              groupsObj[tmpGroupObj.value] = tmpGroupObj;
            } else {
              groupsObj[tmpGroupObj.value].layers.push(layer);
            }
          });
        else {
          layer["sourceType"] = OL_DATA_TYPES.ImageArcGISRest;
          groupedLayer.layers.push(layer);
        }
      }
    });
    if (isGrouped) {
      groupedLayer["grouped"] = true;
      groupedLayer["defaultVisibility"] = groupedLayer.layers[0].defaultVisibility;
      groupedLayer["options"] = groupedLayer.layers[0].options;

      let category = "All Layers";
      if (options.category) category = options.category;
      const tmpGroupedGroupObj = {
        value: category === "All Layers" ? "opengis:all_layers" : category,
        label: category,
        url: options.url,
        secured: options.secured,
        primary: options.primary,
        folderColor,
        prefix: "",
        defaultGroup: false,
        visibleLayers: "",
        wmsGroupUrl: options.url,
        layers: [groupedLayer],
      };
      if (groupsObj[tmpGroupedGroupObj.value] === undefined) {
        groupsObj[tmpGroupedGroupObj.value] = tmpGroupedGroupObj;
      } else {
        groupsObj[tmpGroupedGroupObj.value].layers.push(groupedLayer);
      }
    }

    const keys = Object.keys(groupsObj);
    keys.forEach((key) => {
      let currentGroup = groupsObj[key];
      let layerList = [];
      let layerIndex = currentGroup.layers.length;
      let visibleLayers = [];
      let isDefault = false;

      const buildLayers = (items) => {
        items.forEach((currentLayer) => {
          if (!isDuplicate(layerList, currentLayer.name)) {
            buildESRILayer(
              {
                group: currentGroup,
                layer: currentLayer,
                layerIndex: layerIndex,
                tocType: options.tocType,
              },
              (result) => {
                layerList.push(result);
              },
            );
            layerIndex--;
            visibleLayers.push(currentLayer.name);
          }
        });
      };
      buildLayers(currentGroup.layers);
      let panelOpen = false;
      if (isDefault || options.open) panelOpen = true;
      const groupObj = {
        value: currentGroup.value,
        label: currentGroup.label,
        url: currentGroup.url,
        prefix: currentGroup.prefix,
        defaultGroup: currentGroup.defaultGroup,
        visibleLayers: visibleLayers,
        secured: currentGroup.secured,
        primary: currentGroup.primary,
        folderColor,
        wmsGroupUrl: currentGroup.fullGroupUrl,
        layers: layerList,
        panelOpen: panelOpen,
      };
      if (groupObj.layers.length >= 1) {
        groups.push(groupObj);
        if (isDefault) {
          defaultGroup = groupObj;
          isDefault = false;
        }
      }
    });
    if (defaultGroup === undefined || defaultGroup === null) defaultGroup = groups[0];
    console.log("groups", groups);
    callback({
      groups: groups,
      defaultGroupName: defaultGroup !== undefined ? defaultGroup.value : null,
    });
  });
}
//GET SINGLE LAYER
export async function getSingleLayer(options, callback) {
  let groupArray = [];
  const index = options.index ? options.index : 0;
  const style = { label: options.layerName, value: options.layerName, style: "Default", layer_name: options.layerName };
  const layerOptions = {
    sourceType: options.sourceType,
    source: options.source,
    layerName: options.layerName,
    url: options.url,
    tiled: options.tiled ? true : false,
    name: options.layerName,
    style: style,
    //extent: [-8938992.401246801, 5456230.285257593, -8801900.781241283, 5610242.681997935],
    projection: options.projection ? options.projection : "EPSG:4326",
    labelField: options.labelField,
  };
  LayerHelpers.getLayer(layerOptions, (newSingleLayer) => {
    let groups = options.groups;
    if (!groups) groups = ["All Layers"];

    groups.forEach((groupName) => {
      makeGroup(
        {
          label: groupName,
          defaultGroup: false,
          url: "",
          prefix: "",
          wmsGroupUrl: "",
          customRestUrl: "",
          layers: [],
          value: groupName,
        },
        (newGroup) => {
          makeLayer(
            options.name,
            options.layerName,
            newGroup,
            index,
            options.visible ? true : false,
            options.opacity ? options.opacity : 1,
            newSingleLayer,
            undefined,
            undefined,
            false,
            options.legendUrl || "",
            (retLayer) => {
              if (options.secure !== undefined && retLayer.layer !== undefined) retLayer.layer.setProperties({ secured: options.secure });
              newGroup.layers.push(retLayer);
              groupArray.push(newGroup);
              if (groupArray.length >= groups.length) callback({ groups: groupArray, defaultLayerName: groups[0] });
            },
          );
        },
      );
    });
  });
}
// GET GROUPS FROM GET CAPABILITIES
// GET GROUPS FROM GET CAPABILITIES
export async function getGroupsGC(url, urlType, isReset, tocType, secured = false, primary = false, callback) {
  let defaultGroup = null;
  let isDefault = false;
  let groups = [];

  const remove_underscore = (name) => {
    return helpers.replaceAllInString(name, "_", " ");
  };
  const params = {};
  const headers = {};
  params["mode"] = "cors";
  params["type"] = "text";
  headers["Content-Type"] = "application/text";

  if (secured) {
    params["useBearerToken"] = true;
  }
  get(url, params, (result) => {
    if (result && result.includes("ERROR")) {
      console.log("Error", result);
      callback({ groups: [], defaultGroupName: "" });
      return;
    }
    var parser = new WMSCapabilities();
    const resultObj = parser.read(result);
    let groupLayerList = urlType === "root" ? [resultObj.Capability.Layer.Layer[0]] : urlType === "group" ? resultObj.Capability.Layer.Layer[0].Layer : [resultObj.Capability.Layer.Layer[0]];
    let parentGroup = urlType === "root" ? resultObj.Capability.Layer.Layer[0] : urlType === "group" ? resultObj.Capability.Layer.Layer[0] : resultObj.Capability.Layer.Layer[0];
    let parentKeywords = [];
    if (parentGroup.KeywordList !== undefined) parentKeywords = parentGroup.KeywordList;

    const allParentKeywords = parseGeoServerKeywords(parentKeywords);

    let defaultGroupName = "";
    if (parentKeywords !== undefined && parentKeywords.length > 0) defaultGroupName = allParentKeywords["DEFAULT_GROUP"];

    const geoserverPath = "geoserver";
    //console.log(groupLayerList);

    groupLayerList.forEach((layerInfo) => {
      if (layerInfo.Layer !== undefined) {
        const groupName = layerInfo.Name;
        if (groupName.toUpperCase() === defaultGroupName.toUpperCase()) isDefault = true;
        const groupDisplayName = layerInfo.Title;
        const groupUrl = url.split(`/${geoserverPath}/`)[0] + `/${geoserverPath}/` + helpers.replaceAllInString(groupName, ":", "/") + "/ows?service=wms&version=1.3.0&request=GetCapabilities";
        const fullGroupUrl = url.split(`/${geoserverPath}/`)[0] + `/${geoserverPath}/` + helpers.replaceAllInString(groupName, ":", "/") + "/ows?service=wms&version=1.3.0&request=GetCapabilities";
        let keywords = [];
        if (layerInfo.KeywordList !== undefined) keywords = layerInfo.KeywordList;
        const allGroupKeywords = parseGeoServerKeywords(keywords);
        let visibleLayers = [];
        let groupPrefix = "";
        let allLayersVisible = false;
        if (keywords !== undefined && keywords.length > 0) allLayersVisible = allGroupKeywords["All_VISIBLE_LAYERS"];
        if (keywords !== undefined && keywords.length > 0) groupPrefix = allGroupKeywords["GROUP_PREFIX"];
        if (allLayersVisible) {
          visibleLayers = layerInfo.Layer.map((item) => item.Name);
        } else {
          if (keywords !== undefined && keywords.length > 0) visibleLayers = allGroupKeywords["VISIBLE_LAYERS"];
        }
        let layerList = [];
        if (layerInfo.Layer !== undefined) {
          const groupLayerList = layerInfo.Layer;

          let layerIndex = groupLayerList.length + layerIndexStart;
          const tmpGroupObj = {
            value: groupName,
            label: remove_underscore(groupDisplayName),
            url: groupUrl,
            secured: secured,
            primary: primary,
            prefix: groupPrefix,
            defaultGroup: isDefault,
            visibleLayers: visibleLayers,
            wmsGroupUrl: fullGroupUrl,
          };

          const buildLayers = (layers) => {
            layers.forEach((currentLayer) => {
              if (!isDuplicate(layerList, currentLayer.Name)) {
                buildLayerByGroup(tmpGroupObj, currentLayer, layerIndex, tocType, secured, (result) => {
                  layerList.push(result);
                });
                layerIndex--;
                if (currentLayer.Layer === undefined) {
                  visibleLayers.push(currentLayer.Name);
                } else {
                  buildLayers(currentLayer.Layer);
                }
              }
            });
          };
          buildLayers(layerInfo.Layer);
        }
        let panelOpen = false;
        if (isDefault) panelOpen = true;
        const groupObj = {
          value: groupName,
          label: remove_underscore(groupDisplayName),
          url: groupUrl,
          prefix: groupPrefix,
          defaultGroup: isDefault,
          visibleLayers: visibleLayers,
          secured: secured,
          primary: primary,
          wmsGroupUrl: fullGroupUrl,
          layers: layerList,
          panelOpen: panelOpen,
        };
        if (groupObj.layers.length >= 1) {
          groups.push(groupObj);
          if (isDefault) {
            defaultGroup = groupObj;
            isDefault = false;
          }
        }
      }
    });

    if (defaultGroup === undefined || defaultGroup === null) defaultGroup = groups[0];

    callback({ groups: groups, defaultGroupName: defaultGroupName });
  });
}

export function isDuplicate(layerList, newLayerName) {
  let returnValue = false;
  layerList.forEach((layer) => {
    if (layer.name === newLayerName) {
      returnValue = true;
    }
  });
  return returnValue;
}

export async function buildLayerByGroup(group, layer, layerIndex, tocType, secured = false, callback) {
  if (layer.Layer === undefined) {
    const visibleLayers = group.visibleLayers === undefined ? [] : group.visibleLayers;
    const geoserverPath = "geoserver";
    const layerNameOnly = layer.Name;
    let layerTitle = layer.Title;
    let queryable = layer.queryable !== undefined ? layer.queryable : false;
    let opaque = layer.opaque !== undefined ? layer.opaque : false;
    if (layerTitle === undefined) layerTitle = layerNameOnly;
    let keywords = [];
    if (layer.KeywordList !== undefined) keywords = layer.KeywordList;
    let allKeywords = parseGeoServerKeywords(keywords);
    let styleUrl = layer.Style !== undefined ? layer.Style[0].LegendURL[0].OnlineResource.replace("http:", "https:") : "";
    // STATIC IMAGE LEGEND
    let legendSizeOverride = allKeywords["STATIC_IMAGE_LEGEND"];

    if (legendSizeOverride && styleUrl !== "") {
      const legendSize = layer.Style !== undefined ? layer.Style[0].LegendURL[0].size : [20, 20];
      styleUrl = styleUrl.replace("width=20", `width=${legendSize[0]}`).replace("height=20", `height=${legendSize[1]}`);
    }
    const serverUrl = group.wmsGroupUrl.split(`/${geoserverPath}/`)[0] + `/${geoserverPath}`;
    // const wfsUrlTemplate = (serverUrl, layerName) => `${serverUrl}/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=${layerName.split(" ").join("%20")}&outputFormat=application/json&cql_filter=`;
    // const wfsUrl = wfsUrlTemplate(serverUrl, layer.Name[0]);

    const metadataUrlTemplate = (serverUrl, layerName) => `${serverUrl}/rest/layers/${layerName.split(" ").join("%20")}.json`;
    const metadataUrl = metadataUrlTemplate(serverUrl, layer.Name);

    // LIVE LAYER
    let liveLayer = allKeywords["LIVE_LAYER"];

    // DOWNLOAD
    let canDownload = allKeywords["DOWNLOAD"];

    // IDENTIFY DISPLAY NAME
    let identifyDisplayName = allKeywords["IDENTIFY_DISPLAY_NAME"];

    //DISPLAY NAME
    let displayName = allKeywords["DISPLAY_NAME"];
    if (displayName === "") displayName = layerTitle;

    if (group.prefix !== undefined) {
      displayName = group.prefix !== "" ? group.prefix + " - " + displayName : displayName;
    }
    // ATTRIBUTE TABLE
    let noAttributeTable = allKeywords["NO_ATTRIBUTE_TABLE"];

    // TOC DISPLAY NAME
    const tocDisplayName = layerTitle;

    // OPACITY
    let opacity = allKeywords["OPACITY"];

    //IDENTIFY
    let identifyTitleColumn = allKeywords["IDENTIFY_TITLE_COLUMN"];
    let identifyIdColumn = allKeywords["IDENTIFY_ID_COLUMN"];
    //DISCLAIMER
    let disclaimerTitle = allKeywords["DISCLAIMER_TITLE"];
    let disclaimerUrl = allKeywords["DISCLAIMER_URL"];
    let warningMsg = allKeywords["WARNING"];

    let disclaimer = undefined;
    if (disclaimerUrl !== "" || disclaimerTitle !== "" || warningMsg !== "") {
      disclaimer = { title: disclaimerTitle, url: disclaimerUrl, warning: warningMsg };
    }

    const minScale = layer.MinScaleDenominator;
    const maxScale = layer.MaxScaleDenominator;
    // SET VISIBILITY
    let layerVisible = false;
    if (visibleLayers.includes(layerNameOnly)) {
      layerVisible = true;
    }
    // LAYER PROPS
    LayerHelpers.getLayer(
      {
        sourceType: OL_DATA_TYPES.ImageWMS,
        source: "WMS",
        layerName: layer.Name,
        url: serverUrl + "/wms?layers=" + layer.Name,
        tiled: false,
        name: displayName,
        secured: secured,
      },
      (newLayer) => {
        const wfsUrlTemplate = (rootUrl, layer) => `${rootUrl}/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=${layer}&outputFormat=application/json&cql_filter=`;
        const wfsUrl = wfsUrlTemplate(serverUrl.replace("/wms", ""), layer.Name);

        const workspace = layer.Name.split(":")[0];
        const rootInfoTemplate = (rootUrl, ws, lnOnly) => `${rootUrl}/rest/workspaces/${ws}/layers/${lnOnly}.json`;
        const rootInfoUrl = rootInfoTemplate(serverUrl.replace("/wms", ""), workspace, layerNameOnly);

        newLayer.setVisible(layerVisible);
        newLayer.setOpacity(opacity);
        newLayer.setProperties({
          name: layerNameOnly,
          displayName: displayName,
          tocDisplayName: tocDisplayName,
          wfsUrl: wfsUrl,
          rootInfoUrl: rootInfoUrl,
          disableParcelClick: liveLayer,
          queryable: queryable,
          opaque: opaque,
          minScale: minScale,
          maxScale: maxScale,
          secured: secured,
          extendedProperties: { keywords: Object.assign({}, allKeywords) },
        });
        if (secured) newLayer.setProperties({ secured: true });

        const returnLayer = {
          name: layerNameOnly, // FRIENDLY NAME
          height: 30, // HEIGHT OF DOM ROW FOR AUTOSIZER
          drawIndex: layerIndex, // INDEX USED BY VIRTUAL LIST
          index: layerIndex, // INDEX USED BY VIRTUAL LIST
          styleUrl: styleUrl, // WMS URL TO LEGEND SWATCH IMAGE
          showLegend: false, // SHOW LEGEND USING PLUS-MINUS IN TOC
          legendHeight: -1, // HEIGHT OF IMAGE USED BY AUTOSIZER
          legendImage: null, // IMAGE DATA, STORED ONCE USER VIEWS LEGEND
          visible: layerVisible, // LAYER VISIBLE IN MAP, UPDATED BY CHECKBOX
          layer: newLayer, // OL LAYER OBJECT
          metadataUrl: metadataUrl, // ROOT LAYER INFO FROM GROUP END POINT
          opacity: opacity, // OPACITY OF LAYER
          minScale: minScale, //MinScaleDenominator from geoserver
          maxScale: maxScale, //MaxScaleDenominator from geoserver
          liveLayer: liveLayer, // LIVE LAYER FLAG
          identifyDisplayName: identifyDisplayName, // DISPLAY NAME USED BY IDENTIFY
          group: group.value,
          groupName: group.label,
          canDownload: canDownload, // INDICATES WETHER LAYER CAN BE DOWNLOADED
          displayName: displayName, // DISPLAY NAME USED BY IDENTIFY
          identifyTitleColumn: identifyTitleColumn,
          identifyIdColumn: identifyIdColumn,
          disclaimer: disclaimer,
          wfsUrl: wfsUrl,
          tocDisplayName: tocDisplayName, // DISPLAY NAME USED FOR TOC LAYER NAME
          serverUrl: serverUrl + "/", // BASE URL FOR GEOSERVER
          noAttributeTable: noAttributeTable, // IF TRUE, DISABLE ATTRIBUTE TABLE
          secured: secured,
          extendedProperties: { keywords: Object.assign({}, allKeywords) },
          // elementId: layerNameOnly + "_" + group.value,
        };
        callback(returnLayer);
      },
    );
  }
}

export function updateLayerIndex(layers, callback = undefined) {
  var newLayers = [];
  let layerIndex = layers.length + layerIndexStart;
  for (let index = 0; index < layers.length; index++) {
    const layer = layers[index];

    let newLayer = Object.assign({}, layer);
    newLayer.drawIndex = layerIndex;

    newLayers.push(newLayer);
    if (index === layers.length - 1) {
      if (callback !== undefined) callback(newLayers.concat([]));
      else return newLayers.concat([]);
    }
    layerIndex--;
  }
}
export function updateGroupLayerIndex(groups, callback = undefined) {
  let newGroups = [];
  let layerIndex = layerIndexStart;
  // Loop through groups in reverse to maintain proper layer ordering
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i];
    let newGroup = Object.assign({}, group);
    newGroup.layers = [];

    // Update each layer's index within the group
    for (let j = group.layers.length - 1; j >= 0; j--) {
      const layer = group.layers[j];
      let newLayer = Object.assign({}, layer);

      // Update the layer's z-index and drawing properties
      newLayer.drawIndex = layerIndex;
      newLayer.index = layerIndex;

      newGroup.layers.unshift(newLayer);
      layerIndex++;
    }

    newGroups.unshift(newGroup);
  }

  if (callback !== undefined) {
    callback(newGroups);
  } else {
    return newGroups;
  }
}

export function sortGroupAlphaCompare(a, b) {
  if (a.label < b.label) {
    return -1;
  }
  if (a.label > b.label) {
    return 1;
  }
  return 0;
}
export function sortByAlphaCompare(a, b) {
  if (a.tocDisplayName < b.tocDisplayName) {
    return -1;
  }
  if (a.tocDisplayName > b.tocDisplayName) {
    return 1;
  }
  return 0;
}
export function sortByIndexCompare(a, b) {
  if (a.index > b.index) {
    return -1;
  }
  if (a.index < b.index) {
    return 1;
  }
  return 0;
}

export function parseGeoServerKeywords(keywords) {
  let parseKeywords = Object.assign(
    {},
    {
      DEFAULT_GROUP: { keyword: "DEFAULT_GROUP", type: "string", value: "" },
      LIVE_LAYER: { keyword: "LIVE_LAYER", type: "bool", value: false },
      GROUP_PREFIX: { keyword: "GROUP_PREFIX", type: "string", value: "" },
      DISPLAY_NAME: { keyword: "DISPLAY_NAME", type: "string", value: "" },
      IDENTIFY_TITLE_COLUMN: { keyword: "IDENTIFY_TITLE_COLUMN", type: "string", value: "" },
      IDENTIFY_DISPLAY_NAME: { keyword: "IDENTIFY_DISPLAY_NAME", type: "string", value: "" },
      WARNING: { keyword: "WARNING", type: "string", value: "", splitChar: "" },
      DISCLAIMER_URL: { keyword: "DISCLAIMER_URL", type: "string", value: "", splitChar: "" },
      DISCLAIMER_TITLE: { keyword: "DISCLAIMER_TITLE", type: "string", value: "", splitChar: "" },
      IDENTIFY_ID_COLUMN: { keyword: "IDENTIFY_ID_COLUMN", type: "string", value: "" },
      VISIBLE_LAYERS: { keyword: "VISIBLE_LAYERS", type: "array", value: [], splitChar: ",", relatedKeys: ["All_VISIBLE_LAYERS"] },
      All_VISIBLE_LAYERS: { keyword: "VISIBLE_LAYERS", type: "bool", value: false, checkValue: "ALL" },
      MAP_CENTER: { keyword: "MAP_CENTER", type: "array", value: [], splitChar: "," },
      MAP_ZOOM: { keyword: "MAP_ZOOM", type: "int", value: 1 },
      OPACITY: { keyword: "OPACITY", type: "float", value: 1 },
      DOWNLOAD: { keyword: "DOWNLOAD", type: "bool", value: false },
      NO_ATTRIBUTE_TABLE: { keyword: "NO_ATTRIBUTE_TABLE", type: "bool", value: false },
      STATIC_IMAGE_LEGEND: { keyword: "STATIC_IMAGE_LEGEND", type: "bool", value: false },
    },
  );
  let returnKeywords = {};
  const keys = Object.keys(parseKeywords);
  keys.forEach((key) => (returnKeywords[key] = parseKeywords[key].value));
  const parseValue = (keywordObj, value) => {
    switch (keywordObj.type) {
      case "string":
        if (keywordObj.splitChar) return value.split(keywordObj.splitChar).join("");
        else return value;
      case "bool":
        //boolean keywords are true if present unless there is a string check value
        if (keywordObj.checkValue) return value === keywordObj.checkValue;
        else return value ? value === "true" : true;
      case "int":
        return parseInt(value);
      case "float":
        return parseFloat(value);
      case "array":
        if (keywordObj.splitChar) return value.split(keywordObj.splitChar);
        else return [value];
      default:
        return keywordObj.value;
    }
  };
  keywords.forEach((keyword) => {
    const splitKeyword = keyword.split("=");
    const key = splitKeyword[0];
    splitKeyword.shift();
    const value = splitKeyword.length >= 1 ? splitKeyword.join("=") : undefined;
    if (parseKeywords[key]) {
      returnKeywords[key] = parseValue(parseKeywords[key], value);
      if (parseKeywords[key].relatedKeys) {
        parseKeywords[key].relatedKeys.forEach((relation) => {
          returnKeywords[relation] = parseValue(parseKeywords[relation], value);
        });
      }
    }
  });

  return returnKeywords;
}

/***
 * =======================================
 * ESRI SPECIFIC FUNCTIONS
 * =======================================
 */

function parseESRIDescription(description) {
  const descriptionParts = description.replace(/(<([^>]+)>)/gi, "").split("#");
  let returnObj = {
    isGroupOn: "",
    isLiveLayer: false,
    isVisible: false,
    isOpen: false,
    sar: false,
    description: "",
    refreshInterval: "",
    modalURL: "",
    categories: [],
  };

  descriptionParts.forEach((descriptionPart) => {
    let parts = descriptionPart.split("=");
    let key = parts[0].trim();
    if (key != null && key.length !== 0) {
      //VALUE STRING
      let value = parts[1];
      switch (key.toUpperCase()) {
        case "CATEGORY":
          value.split(",").forEach((item) => {
            returnObj.categories.push(item.trim());
          });
          break;
        case "LIVELAYER":
          returnObj.isLiveLayer = value.trim().toUpperCase() === "TRUE";
          break;
        case "GROUPON":
          returnObj.isGroupOn = value.trim().toUpperCase() === "TRUE";
          break;
        case "VISIBLE":
          returnObj.isVisible = value.trim().toUpperCase() === "TRUE";
          break;
        case "OPEN":
          returnObj.isOpen = value.trim().toUpperCase() === "TRUE";
          break;
        case "SAR":
          returnObj.sar = value.trim().toUpperCase() === "TRUE";
          break;
        case "DESCRIPTION":
          returnObj.description = value;
          break;
        case "REFRESH":
          returnObj.refreshInterval = value;
          break;
        case "MODALURL":
          returnObj.modalURL = value;
          break;
        default:
          break;
      }
    }
  });
  if (returnObj.categories.length === 0) returnObj.categories.push("Uncategorized");

  return returnObj;
}

export async function buildESRILayer(options, callback) {
  //parse required options and set defaults
  let group = options.group;
  let layer = options.layer;
  let layerIndex = options.layerIndex;
  let secured = options.group.secured !== undefined ? options.group.secured : false;
  let primary = options.group.primary !== undefined ? options.group.primary : false;

  if (layer !== undefined) {
    const visibleLayers = group.visibleLayers === undefined ? [] : group.visibleLayers;

    const layerNameOnly = layer.name;
    let layerTitle = layer.options.title;

    if (layerTitle === undefined) layerTitle = layerNameOnly;

    let styleUrl = "";
    // STATIC IMAGE LEGEND
    let legendSizeOverride = false;

    if (legendSizeOverride && styleUrl !== "") {
      const legendSize = layer.Style !== undefined ? layer.Style.Legend.size : [20, 20];
      styleUrl = styleUrl.replace("width=20", `width=${legendSize[0]}`).replace("height=20", `height=${legendSize[1]}`);
    }
    const serverUrl = group.url;
    // Update metadataUrl to include token if secured
    let metadataUrl = `${layer.url}${layer.url.indexOf("?") > 0 ? "&" : "?"}f=json`;

    // Check if the URL already has a token parameter
    const urlObj = new URL(layer.url);
    const urlParams = new URLSearchParams(urlObj.searchParams);
    const url_token = urlParams.get("token");

    // LIVE LAYER
    let liveLayer = layer.options.isLiveLayer;
    // DOWNLOAD
    let canDownload = layer.options.canDownload !== undefined ? layer.options.canDownload : false;
    // IDENTIFY DISPLAY NAME
    let identifyDisplayName = layer.options.idenfityName;
    //DISPLAY NAME
    let displayName = layer.options.displayName;
    if (displayName === "" || displayName === undefined) displayName = layerTitle;

    if (group.prefix !== undefined) {
      displayName = group.prefix !== "" ? group.prefix + " - " + displayName : displayName;
    }
    // ATTRIBUTE TABLE
    let noAttributeTable = layer.options.noAttributeTable !== undefined ? layer.options.noAttributeTable : false;

    // TOC DISPLAY NAME
    const tocDisplayName = layerTitle;
    //HAS ATTACHMENTS
    const hasAttachments = layer.hasAttachments;
    // OPACITY
    let opacity = layer.options.opacity;

    //IDENTIFY
    let identifyTitleColumn = layer.options.identifyTitleColumn;
    let identifyIdColumn = layer.options.identifyIdColumn;
    //DISCLAIMER
    let disclaimerTitle = layer.options.disclaimerTitle;
    let disclaimerUrl = layer.options.disclaimerUrl;
    let disclaimer = undefined;
    if (disclaimerUrl !== "" || disclaimerTitle !== "") {
      disclaimer = { title: disclaimerTitle, url: disclaimerUrl };
    }
    const minScale = layer.options.minScale;
    const maxScale = layer.options.maxScale;
    // SET VISIBILITY
    let layerVisible = layer.visible || visibleLayers.includes(layerNameOnly);

    // LAYER PROPS
    const layerOptions = {
      sourceType: OL_DATA_TYPES.ImageArcGISRest,
      source: "rest",
      projection: layer.sourceSpatialReference && layer.sourceSpatialReference.latestWkid ? `${layer.sourceSpatialReference.latestWkid}` : "3857",
      layerName: layer.name,
      url: layer.url,
      tiled: false,
      extent: layer.extent,
      name: layer.name,
      // Add secured flag to layerOptions
      secured: secured,
    };

    if (layer.grouped) {
      layerOptions["layers"] = layer.layers;
      layerOptions.sourceType = OL_DATA_TYPES.LayerGroup;
    }

    LayerHelpers.getLayer(layerOptions, (newLayer) => {
      //const identifyUrl = (url) => `${url}/query?geometry=#GEOMETRY#&geometryType=esriGeometryEnvelope&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=true&returnTrueCurves=false&returnIdsOnly=false&returnCountOnly=false&returnZ=false&returnM=false&returnDistinctValues=false&returnExtentOnly=false&quantizationParameters=&f=geojson`;
      const identifyUrl = (options) =>
        `${options.url}/identify?geometry=${options.point}&geometryType=${options.geometryType}&layers=visible%3A${options.layerId}&sr=3857&datumTransformations=3857&tolerance=${options.tolerance}&mapExtent=${options.extent}&imageDisplay=${options.resolution}&maxAllowableOffset=10&returnGeometry=true&returnFieldName=false&f=json`;

      const getAttachmentUrl = (options) => `${options.url}/${options.layerId}/queryAttachments?objectIds=${options.objectId}&returnUrl=true&f=json`;

      let attachmentUrl = hasAttachments
        ? getAttachmentUrl({
            url: layer.rootUrl,
            layerId: layer.id,
            objectId: "#OBJECTID#",
          })
        : null;

      let wfsUrl = identifyUrl({
        url: layer.rootUrl,
        point: "#GEOMETRY#",
        layerId: layer.id,
        tolerance: "#TOLERANCE#",
        extent: "#EXTENT#",
        resolution: "#RESOLUTION#",
        geometryType: "#GEOMETRYTYPE#",
      });

      // Add token to URLs if secured and token available
      if (url_token) {
        wfsUrl = `${wfsUrl}&token=${url_token}`;
        if (hasAttachments && attachmentUrl) attachmentUrl = `${attachmentUrl}&token=${url_token}`;
        if (!metadataUrl.includes("token=")) metadataUrl = `${metadataUrl}&token=${url_token}`;
      } else if (secured) {
        // If secured but no token in URL, log a warning
        console.warn("Layer marked as secured but no token available in URL:", layer.name);
      }

      let legendHeight = -1;
      if (layer.legend !== undefined && layer.legend !== null) {
        legendHeight = 36;
        layer.legend.legend.forEach((legendItem) => {
          legendHeight += parseInt(legendItem.height);
        });
      }

      const returnLayer = {
        name: layerNameOnly, // FRIENDLY NAME
        height: 30, // HEIGHT OF DOM ROW FOR AUTOSIZER
        drawIndex: layerIndex, // INDEX USED BY VIRTUAL LIST
        index: layerIndex, // INDEX USED BY VIRTUAL LIST
        styleUrl: styleUrl, // WMS URL TO LEGEND SWATCH IMAGE
        showLegend: false, // SHOW LEGEND USING PLUS-MINUS IN TOC
        legendHeight: legendHeight, // HEIGHT OF IMAGE USED BY AUTOSIZER
        legendImage: null, // IMAGE DATA, STORED ONCE USER VIEWS LEGEND
        legendObj: layer.legend, // ESRI JSON LEGEND OBJECT
        visible: layerVisible, // LAYER VISIBLE IN MAP, UPDATED BY CHECKBOX
        layer: newLayer, // OL LAYER OBJECT
        metadataUrl: metadataUrl, // ROOT LAYER INFO FROM GROUP END POINT
        opacity: opacity, // OPACITY OF LAYER
        minScale: minScale, //MinScaleDenominator from geoserver
        maxScale: maxScale, //MaxScaleDenominator from geoserver
        liveLayer: liveLayer, // LIVE LAYER FLAG
        identifyDisplayName: identifyDisplayName, // DISPLAY NAME USED BY IDENTIFY
        group: group.value,
        groupName: group.label,
        canDownload: canDownload, // INDICATES WETHER LAYER CAN BE DOWNLOADED
        displayName: displayName, // DISPLAY NAME USED BY IDENTIFY
        identifyTitleColumn: identifyTitleColumn,
        identifyIdColumn: identifyIdColumn,
        disclaimer: disclaimer,
        wfsUrl: wfsUrl,
        tocDisplayName: tocDisplayName, // DISPLAY NAME USED FOR TOC LAYER NAME
        serverUrl: serverUrl + "/", // BASE URL FOR GEOSERVER
        noAttributeTable: noAttributeTable, // IF TRUE, DISABLE ATTRIBUTE TABLE
        secured: secured,
        primary: primary,
        hasAttachments: hasAttachments,
        attachmentUrl: hasAttachments ? attachmentUrl : null,
        // elementId: layerNameOnly + "_" + group.value,
      };
      callback(returnLayer);
    });
  }
}
export function sortLayers(layers, sortAlpha = false) {
  let newLayers = Object.assign([{}], layers);
  if (sortAlpha) newLayers.sort(sortByAlphaCompare);
  else newLayers.sort(sortByIndexCompare);

  return updateLayerIndex(newLayers);
}

export function sortGroups(groups, callback = undefined) {
  let primaryGroups = Object.assign(
    [],
    groups.filter((item) => item.primary),
  );
  let nonPrimaryGroups = Object.assign(
    [],
    groups.filter((item) => !item.primary),
  );
  primaryGroups.sort(sortGroupAlphaCompare);
  nonPrimaryGroups.sort(sortGroupAlphaCompare);
  if (callback !== undefined) callback([...primaryGroups, ...nonPrimaryGroups]);
  else return [...primaryGroups, ...nonPrimaryGroups];
}

export function sortGroupsLayers(groups, sortAlpha = false, callback = undefined) {
  sortGroups(groups, (sortedGroups) => {
    const newGroups = [];
    sortedGroups.forEach((group) => {
      let newGroup = Object.assign({}, group);
      let newLayers = Object.assign([], group.layers);
      if (sortAlpha) newLayers.sort(sortByAlphaCompare);
      else newLayers.sort(sortByIndexCompare);
      newGroup.layers = newLayers;
      newGroups.push(newGroup);
    });

    updateGroupLayerIndex(newGroups, (indexedGroups) => {
      if (callback !== undefined) callback(indexedGroups);
      else return indexedGroups;
    });
  });
}

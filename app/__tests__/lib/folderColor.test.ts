import { DEFAULT_FOLDER_COLOR, LEGACY_RED_FOLDER_COLOR, migrateLegacyFolderSources, resolveFolderColor, toPickerColor } from "@/lib/folderColor";
import { JSONToSettings } from "@/lib/JSONTranslation";

describe("folderColor", () => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("migrateLegacyFolderSources sets the legacy red color only when folderColor is unset", () => {
    const sources: Array<{ layerUrl: string; useRedFolder?: boolean; folderColor?: string }> = [
      { layerUrl: "a", useRedFolder: true },
      { layerUrl: "b", useRedFolder: true, folderColor: "#123456" },
      { layerUrl: "c" },
    ];

    expect(migrateLegacyFolderSources(sources)).toEqual([
      { layerUrl: "a", useRedFolder: true, folderColor: LEGACY_RED_FOLDER_COLOR },
      { layerUrl: "b", useRedFolder: true, folderColor: "#123456" },
      { layerUrl: "c" },
    ]);
  });

  test("resolveFolderColor prefers a valid folderColor and falls back otherwise", () => {
    expect(resolveFolderColor({ folderColor: "#abc", useRedFolder: true })).toBe("#abc");
    expect(resolveFolderColor({ folderColor: "bad", useRedFolder: true })).toBe(LEGACY_RED_FOLDER_COLOR);
    expect(resolveFolderColor({})).toBe(DEFAULT_FOLDER_COLOR);
  });

  test("toPickerColor expands 3-digit hex and lowercases the value", () => {
    expect(toPickerColor("#ABC")).toBe("#aabbcc");
    expect(toPickerColor("#CC0000")).toBe("#cc0000");
    expect(toPickerColor(undefined)).toBe(DEFAULT_FOLDER_COLOR);
  });

  test("JSONToSettings translates legacy useRedFolder sources on load", () => {
    const settings = JSONToSettings({ sources: [{ layerUrl: "a", type: "arcgis", useRedFolder: true }] });

    expect(settings.Layers?.sources).toEqual([{ layerUrl: "a", type: "arcgis", useRedFolder: true, folderColor: LEGACY_RED_FOLDER_COLOR }]);
  });
});

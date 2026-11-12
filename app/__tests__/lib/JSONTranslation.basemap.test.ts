import { JSONToSettings, SettingsToJSON } from "@/lib/JSONTranslation";

const SERVICE = { url: "https://test.com/imagery/2025", name: "2025", fullExtent: [1, 2, 3, 4], type: "TileImage" };

describe("JSONTranslation Basemaps defaultImageryName", () => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("reads baseMapServices.defaultImageryName into settings", () => {
    const settings = JSONToSettings({ baseMapServices: { defaultImageryName: "2025", imageryServices: [SERVICE] } });
    expect(settings.Basemaps?.defaultImageryName).toBe("2025");
  });

  it("round-trips baseMapServices.defaultImageryName", () => {
    const settings = JSONToSettings({ baseMapServices: { defaultImageryName: "2025", imageryServices: [SERVICE] } });
    const json = SettingsToJSON(settings);
    expect(json.baseMapServices.defaultImageryName).toBe("2025");
    expect(json.baseMapServices.imageryServices).toEqual([SERVICE]);
  });

  it("omits the key when unset", () => {
    const settings = JSONToSettings({ baseMapServices: { imageryServices: [SERVICE] } });
    const json = SettingsToJSON(settings);
    expect(json.baseMapServices).not.toHaveProperty("defaultImageryName");
  });
});

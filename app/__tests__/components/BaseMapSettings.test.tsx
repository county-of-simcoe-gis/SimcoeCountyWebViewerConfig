import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BaseMapSettings from "@/components/BaseMapSettings";
import { BasemapImageryService } from "@/interfaces/BasemapSourceType";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the imagery-services config so tests are independent of the real defaults.
// NOTE: the service names ("2022", "2025") intentionally match entries in the real
// config/imagery-services.json because "default" detection is name-based.
jest.mock("../../../config/imagery-services.json", () => ({
  imageryServices: [
    {
      url: "https://test.com/imagery/2022",
      name: "2022",
      fullExtent: [1, 2, 3, 4],
      type: "TileImage",
    },
    {
      url: "https://test.com/imagery/2025",
      name: "2025",
      fullExtent: [5, 6, 7, 8],
      type: "TileImage",
    },
  ],
}));

const makeService = (name: string, overrides: Partial<BasemapImageryService> = {}): BasemapImageryService => ({
  url: `https://test.com/imagery/${name}`,
  name,
  fullExtent: [0, 0, 0, 0],
  type: "TileImage",
  ...overrides,
});

const CUSTOM_ALPHA = makeService("Custom A", { url: "https://custom.example.com/alpha", type: "XYZ" });
const CUSTOM_BETA = makeService("Custom B", { url: "https://custom.example.com/beta" });
// Default-named overrides that are exact copies of the mocked defaults above
const OVERRIDE_2022: BasemapImageryService = { url: "https://test.com/imagery/2022", name: "2022", fullExtent: [1, 2, 3, 4], type: "TileImage" };
const OVERRIDE_2025: BasemapImageryService = { url: "https://test.com/imagery/2025", name: "2025", fullExtent: [5, 6, 7, 8], type: "TileImage" };

// Mock the settings store
const mockUpdateSettings = jest.fn();

jest.mock("@/stores/settingsStore", () => {
  // Default store state: two saved custom overrides (constructed inside the factory because
  // jest.mock factories cannot reference out-of-scope variables)
  const createDefaultSettings = () =>
    ({
      Basemaps: {
        defaultButton: "imagery",
        imageryServices: [
          { url: "https://custom.example.com/alpha", name: "Custom A", fullExtent: [0, 0, 0, 0], type: "XYZ" },
          { url: "https://custom.example.com/beta", name: "Custom B", fullExtent: [0, 0, 0, 0], type: "TileImage" },
        ],
      },
    }) as unknown as SettingsType;

  let mockSettings = createDefaultSettings();

  return {
    useSettingsStore: () => ({
      // Read mockSettings lazily so every render sees the latest state
      get settings() {
        return mockSettings;
      },
      handleChange: (newSettings: SettingsType) => {
        mockUpdateSettings(newSettings);
        mockSettings = {
          ...mockSettings,
          ...newSettings,
          Basemaps: {
            ...mockSettings.Basemaps,
            ...newSettings.Basemaps,
          },
        };
      },
    }),
    __resetMockSettings: () => {
      mockSettings = createDefaultSettings();
    },
    __setMockSettings: (basemaps: SettingsType["Basemaps"] | undefined) => {
      mockSettings = { Basemaps: basemaps } as unknown as SettingsType;
    },
    __getMockSettings: () => mockSettings,
  };
});

const { __resetMockSettings, __setMockSettings, __getMockSettings } = jest.requireMock("@/stores/settingsStore");

const openImageryTab = () => {
  fireEvent.click(screen.getByRole("button", { name: "Imagery Services" }));
};

const getPersistedImageryServices = (): BasemapImageryService[] | undefined => __getMockSettings().Basemaps?.imageryServices;

const getPersistedNames = (): string[] => getPersistedImageryServices()?.map((s: BasemapImageryService) => s.name) ?? [];

// Service names currently displayed in the imagery list (the list is rendered in reverse of the
// stored order; the stored order is what gets persisted)
const getDisplayedNames = (): string[] => screen.getAllByPlaceholderText("Service Name").map((input) => (input as HTMLInputElement).value);

describe("BaseMapSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
  });

  it("renders with initial values", () => {
    render(<BaseMapSettings />);

    expect(screen.getByText("General Settings")).toBeInTheDocument();
    expect(screen.getByText("Imagery Services")).toBeInTheDocument();

    const selectElement = screen.getByDisplayValue("Imagery");
    expect(selectElement).toBeInTheDocument();
    // Saved defaultButton is "imagery" in the mock settings
    const imageryOption = screen.getByRole("option", { name: "Imagery" }) as HTMLOptionElement;
    expect(imageryOption.selected).toBeTruthy();
  });

  it("updates default button selection", async () => {
    render(<BaseMapSettings />);

    fireEvent.change(screen.getByDisplayValue("Imagery"), { target: { value: "topo" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];
      expect(lastCallArg.Basemaps.defaultButton).toBe("topo");
    });
  });

  it("adds a new imagery service", async () => {
    render(<BaseMapSettings />);
    openImageryTab();

    fireEvent.click(screen.getByRole("button", { name: "Add Imagery Service" }));

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            imageryServices: expect.arrayContaining([
              expect.objectContaining({
                name: expect.stringContaining("New Imagery"),
              }),
            ]),
          }),
        }),
      );
    });
  });

  it("removes an imagery service", async () => {
    render(<BaseMapSettings />);
    openImageryTab();

    // Stored [Custom A, Custom B] displays reversed as [Custom B, Custom A]; remove the top row
    const removeButtons = screen.getAllByRole("button", { name: "Remove" });
    fireEvent.click(removeButtons[0]);

    await waitFor(() => {
      expect(getPersistedNames()).toEqual(["Custom A"]);
    });
  });

  it("persists custom imagery services", async () => {
    render(<BaseMapSettings />);
    openImageryTab();

    fireEvent.click(screen.getByRole("button", { name: "Add Imagery Service" }));

    // New services are appended to the stored list, which is the TOP of the reversed display
    const nameInputs = screen.getAllByPlaceholderText("Service Name");
    const lastNameInput = nameInputs[0];

    const uniqueName = "Unique Test Service Name";
    fireEvent.change(lastNameInput, { target: { value: uniqueName } });

    const urlInputs = screen.getAllByPlaceholderText("Service URL");
    const lastUrlInput = urlInputs[0];
    const uniqueUrl = "https://unique-test-url.com/tiles";
    fireEvent.change(lastUrlInput, { target: { value: uniqueUrl } });

    expect(screen.getByDisplayValue(uniqueName)).toBeInTheDocument();
    expect(screen.getByDisplayValue(uniqueUrl)).toBeInTheDocument();

    const updatedName = "Updated Service Name";
    fireEvent.change(lastNameInput, { target: { value: updatedName } });

    await waitFor(() => {
      const service = getPersistedImageryServices()?.find((s) => s.url === uniqueUrl);
      expect(service).toBeTruthy();
      expect(service?.name).toBe(updatedName);
    });
  });

  describe("override loading behavior", () => {
    it("displays a full saved list in reverse order when its length matches the defaults", () => {
      // Saved [Custom A, Custom B] (length == defaults length) is stored in full, shown reversed
      render(<BaseMapSettings />);
      openImageryTab();

      expect(getDisplayedNames()).toEqual(["Custom B", "Custom A"]);
      expect(getPersistedNames()).toEqual(["Custom A", "Custom B"]);
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("prepends the untouched default prefix ahead of a short suffix", () => {
      // Saved [Custom A] (length 1 < 2 defaults) → stored [2022, Custom A], shown reversed
      __setMockSettings({ defaultButton: "topo", imageryServices: [CUSTOM_ALPHA] });
      render(<BaseMapSettings />);
      openImageryTab();

      expect(getDisplayedNames()).toEqual(["Custom A", "2022"]);
      expect(getPersistedNames()).toEqual(["Custom A"]);
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("restores the exact saved order, including custom layers placed between defaults", () => {
      // Saved [Custom A, OVERRIDE_2025, Custom B] (length 3 > 2 defaults) → full list, prefix 0,
      // shown reversed
      __setMockSettings({
        defaultButton: "topo",
        imageryServices: [CUSTOM_ALPHA, OVERRIDE_2025, CUSTOM_BETA],
      });
      render(<BaseMapSettings />);
      openImageryTab();

      expect(getDisplayedNames()).toEqual(["Custom B", "2025", "Custom A"]);
      expect(getPersistedNames()).toEqual(["Custom A", "2025", "Custom B"]);
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("reloads the user's example order exactly", () => {
      // Mirrors the user's real config: 2021 (custom) at the 2022 slot, 2022–2024 overrides,
      // Google (custom), then 2025 — here with two defaults it is [2021, 2022, Google, 2025]
      const example = [
        makeService("2021", { url: "https://maps2.simcoe.ca/arcgis/rest/services/Public/Ortho_2021_Innisfil/MapServer/tile/{z}/{y}/{x}" }),
        OVERRIDE_2022,
        makeService("Google", { url: "https://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}", type: "XYZ" }),
        OVERRIDE_2025,
      ];
      __setMockSettings({ defaultButton: "topo", imageryServices: example });
      render(<BaseMapSettings />);
      openImageryTab();

      // Stored order is unchanged; the display shows it reversed
      expect(getDisplayedNames()).toEqual(["2025", "Google", "2022", "2021"]);
      expect(getPersistedNames()).toEqual(["2021", "2022", "Google", "2025"]);
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("does not modify settings when only browsing to the tab", () => {
      render(<BaseMapSettings />);
      openImageryTab();

      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("keeps the display stable across remounts", () => {
      // Full list (length 3 > 2 defaults) → displays as-is, stable across remounts
      const savedOrder = [CUSTOM_ALPHA, OVERRIDE_2025, CUSTOM_BETA];
      __setMockSettings({ defaultButton: "topo", imageryServices: savedOrder });

      const first = render(<BaseMapSettings />);
      openImageryTab();
      expect(getDisplayedNames()).toEqual(["Custom B", "2025", "Custom A"]);
      first.unmount();

      const second = render(<BaseMapSettings />);
      openImageryTab();
      expect(getDisplayedNames()).toEqual(["Custom B", "2025", "Custom A"]);
      second.unmount();

      // The saved list is untouched and nothing was written
      expect(getPersistedNames()).toEqual(["Custom A", "2025", "Custom B"]);
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });
  });

  describe("fresh config behavior", () => {
    it("shows all default layers when no overrides are saved", () => {
      __setMockSettings(undefined);
      render(<BaseMapSettings />);
      openImageryTab();

      // Defaults display in reverse
      expect(getDisplayedNames()).toEqual(["2025", "2022"]);
      // Nothing should be persisted just by browsing
      expect(mockUpdateSettings).not.toHaveBeenCalled();
      expect(getPersistedImageryServices()).toBeUndefined();
    });

    it("persists an empty override list when the displayed list matches the defaults", async () => {
      __setMockSettings(undefined);
      render(<BaseMapSettings />);

      // Editing only the default button persists the displayed list as no overrides
      fireEvent.change(screen.getByDisplayValue("Topo"), { target: { value: "imagery" } });

      await waitFor(() => {
        expect(__getMockSettings().Basemaps.defaultButton).toBe("imagery");
      });
      expect(getPersistedNames()).toEqual([]);
    });
  });

  describe("default imagery name", () => {
    const SAVED = { defaultButton: "topo", defaultImageryName: "Custom A", imageryServices: [CUSTOM_ALPHA, CUSTOM_BETA] };
    const getDefaultImagerySelect = () => screen.getByDisplayValue(/^(None|Custom A|Custom B)$/) as HTMLSelectElement;

    it("shows the saved value and does not write to the store when browsing", () => {
      __setMockSettings(SAVED);
      render(<BaseMapSettings />);

      expect(getDefaultImagerySelect().value).toBe("Custom A");
      expect(mockUpdateSettings).not.toHaveBeenCalled();
    });

    it("persists a selected service name", async () => {
      __setMockSettings({ ...SAVED, defaultImageryName: undefined });
      render(<BaseMapSettings />);

      fireEvent.change(getDefaultImagerySelect(), { target: { value: "Custom B" } });

      await waitFor(() => {
        expect(__getMockSettings().Basemaps.defaultImageryName).toBe("Custom B");
      });
    });

    it("clears the value when None is selected", async () => {
      __setMockSettings(SAVED);
      render(<BaseMapSettings />);

      fireEvent.change(getDefaultImagerySelect(), { target: { value: "" } });

      await waitFor(() => {
        expect(__getMockSettings().Basemaps.defaultImageryName).toBeUndefined();
      });
    });

    it("drops the value when the named service is removed", async () => {
      __setMockSettings(SAVED);
      render(<BaseMapSettings />);
      openImageryTab();

      // Stored [Custom A, Custom B] displays reversed; "Custom A" is the second row
      fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[1]);

      await waitFor(() => {
        expect(getPersistedNames()).toEqual(["Custom B"]);
      });
      expect(__getMockSettings().Basemaps.defaultImageryName).toBeUndefined();
    });

    it("drops the value when the named service is renamed", async () => {
      __setMockSettings(SAVED);
      render(<BaseMapSettings />);
      openImageryTab();

      fireEvent.change(screen.getAllByPlaceholderText("Service Name")[1], { target: { value: "Renamed" } });

      await waitFor(() => {
        expect(getPersistedNames()).toContain("Renamed");
      });
      expect(__getMockSettings().Basemaps.defaultImageryName).toBeUndefined();
    });
  });

  describe("reordering", () => {
    it("persists the full suffix from the first deviation after reordering", async () => {
      // Saved [Custom A] → stored [2022, Custom A] → display [Custom A, 2022];
      // move "2022" to the top of the display
      __setMockSettings({ defaultButton: "topo", imageryServices: [CUSTOM_ALPHA] });
      render(<BaseMapSettings />);
      openImageryTab();

      const moveUpButtons = screen.getAllByTitle("Move Up");
      fireEvent.click(moveUpButtons[1]); // Move "2022" above "Custom A" in the display

      await waitFor(() => {
        // Stored becomes [Custom A, 2022]: deviation at index 0 → whole list kept
        expect(getPersistedNames()).toEqual(["Custom A", "2022"]);
      });
    });

    it("keeps every item after the point where the order deviates from the defaults", async () => {
      // Stored [Custom A, Custom B] → display [Custom B, Custom A]; move "Custom A" up
      render(<BaseMapSettings />);
      openImageryTab();

      const moveUpButtons = screen.getAllByTitle("Move Up");
      fireEvent.click(moveUpButtons[1]); // Move "Custom A" above "Custom B" in the display

      await waitFor(() => {
        expect(getPersistedNames()).toEqual(["Custom B", "Custom A"]);
      });
    });
  });

  describe("default service badges and restore", () => {
    it("shows a Default badge for default-named services and allows removing any service", async () => {
      // A saved list as long as the defaults is stored in full (length marks deviation at 0),
      // so this displays exactly as saved
      __setMockSettings({
        defaultButton: "topo",
        imageryServices: [OVERRIDE_2022, CUSTOM_ALPHA],
      });
      render(<BaseMapSettings />);
      openImageryTab();

      expect(screen.getAllByText("Default").length).toBeGreaterThan(0);

      // Stored [2022, Custom A] displays reversed as [Custom A, 2022]; remove the "2022" row (index 1)
      const removeButtons = screen.getAllByRole("button", { name: "Remove" });
      expect(removeButtons[1]).not.toBeDisabled();
      fireEvent.click(removeButtons[1]);

      await waitFor(() => {
        // [Custom A]: deviation at index 0, no prefix to restore
        expect(getPersistedNames()).toEqual(["Custom A"]);
      });
    });

    it("shows a Modified badge and restores the default values", async () => {
      // Full list [modified 2022, Custom A] (length 2 == defaults) → displays as-is
      const modified2022 = makeService("2022", { url: "https://test.com/imagery/modified-2022" });
      __setMockSettings({
        defaultButton: "topo",
        imageryServices: [modified2022, CUSTOM_ALPHA],
      });
      render(<BaseMapSettings />);
      openImageryTab();

      expect(screen.getAllByText("Modified")).toHaveLength(1);

      fireEvent.click(screen.getByRole("button", { name: "Restore Default" }));

      await waitFor(() => {
        // After restoring, display is [2022, Custom A]: deviation at index 1 → suffix [Custom A]
        expect(getPersistedNames()).toEqual(["Custom A"]);
      });
    });
  });
});

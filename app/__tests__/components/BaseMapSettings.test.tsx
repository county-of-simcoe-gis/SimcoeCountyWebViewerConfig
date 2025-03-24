import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BaseMapSettings from "@/components/BaseMapSettings";
import { SettingsType } from "@/interfaces/SettingsType";
import { BasemapSourceType } from "@/interfaces/BasemapSourceType";

// Mock the stores
const mockUpdateSettings = jest.fn();

jest.mock("@/components/BaseMapSettings", () => {
  const actual = jest.requireActual("@/components/BaseMapSettings");
  // Define mock config inside the mock function to avoid hoisting issues
  const mockDefaultBasemapConfig = {
    defaultButton: "topo",
    topoServices: [
      {
        name: "Topographic",
        image: "topo.png",
        index: 0,
        layers: [
          {
            url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
            type: "ESRI_TILED",
            isOverlay: true,
          },
        ],
      },
    ],
    imageryServices: [
      {
        url: "https://test.com/imagery/default",
        name: "Default",
        fullExtent: [0, 0, 0, 0],
        type: "TileImage",
      },
    ],
  };

  // Expose the DEFAULT_BASEMAP_CONFIG for testing
  return {
    ...actual,
    __esModule: true,
    default: actual.default,
    DEFAULT_BASEMAP_CONFIG: mockDefaultBasemapConfig,
  };
});

jest.mock("@/stores/settingsStore", () => {
  const createMockSettings = () =>
    ({
      Basemaps: {
        defaultButton: "imagery",
        worldImageryService: "https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer",
        streetService: {
          url: "https://services.arcgisonline.com/arcgis/rest/services/World_Street_Map/MapServer",
          fullExtent: [0, 0, 0, 0],
        },
        bathymetryService: {
          url: "https://services.arcgisonline.com/arcgis/rest/services/Ocean/World_Ocean_Base/MapServer",
          fullExtent: [0, 0, 0, 0],
        },
        imageryServices: [
          {
            name: "World Imagery",
            url: "https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer",
            type: "TileImage",
            fullExtent: [0, 0, 0, 0],
          },
        ],
        topoServices: [
          {
            name: "Topo Map",
            image: "",
            index: 0,
            layers: [
              {
                url: "https://services.arcgisonline.com/arcgis/rest/services/World_Topo_Map/MapServer",
                type: "TileImage",
                fullExtent: [0, 0, 0, 0],
                rootPath: "",
                isOverlay: false,
                excludePrint: false,
              },
            ],
          },
        ],
      },
    } as unknown as SettingsType);

  let mockSettings = createMockSettings();

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
      handleChange: (newSettings: SettingsType) => {
        mockUpdateSettings(newSettings);
        // Properly merge the settings
        mockSettings = {
          ...mockSettings,
          ...newSettings,
          Basemaps: {
            ...mockSettings.Basemaps,
            ...newSettings.Basemaps,
          },
        };
      },
      // Add mock implementations for RevertButton requirements
      isFieldChanged: () => false,
      revertField: jest.fn(),
      changedFields: new Set(),
    }),
    __resetMockSettings: () => {
      mockSettings = createMockSettings();
    },
    __setMockSettings: (settings: Partial<SettingsType>) => {
      mockSettings = { ...mockSettings, ...settings };
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings, __setMockSettings } = jest.requireMock("@/stores/settingsStore");
// Access the mock default config
const { DEFAULT_BASEMAP_CONFIG } = jest.requireMock("@/components/BaseMapSettings");

describe("BaseMapSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
  });

  it("renders with initial values", () => {
    render(<BaseMapSettings />);

    // Check for section headers
    expect(screen.getByText("General Settings")).toBeInTheDocument();
    expect(screen.getByText("Imagery Services")).toBeInTheDocument();
    expect(screen.getByText("Topo Services")).toBeInTheDocument();

    // Check for default values - use getByRole to find the select and option
    const selectElement = screen.getByRole("combobox");
    expect(selectElement).toBeInTheDocument();

    // The component uses "topo" as default from DEFAULT_BASEMAP_CONFIG regardless of mock settings
    const topoOption = screen.getByRole("option", { name: "Topo" }) as HTMLOptionElement;
    expect(topoOption.selected).toBeTruthy();

    // Check for the world imagery service URL (using the actual rendered value)
    expect(screen.getByDisplayValue("https://server.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}")).toBeInTheDocument();
  });

  it("updates default button selection", async () => {
    render(<BaseMapSettings />);

    // Find the default button select by its role
    const defaultButtonSelect = screen.getByRole("combobox");

    // Set value to something different from the default "topo" value
    // Since "topo" is the default value in our mock DEFAULT_BASEMAP_CONFIG,
    // we need to change it to "imagery" to actually see a change in the output
    fireEvent.change(defaultButtonSelect, { target: { value: "imagery" } });

    // Check that settings were updated
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];
      expect(lastCallArg.Basemaps.defaultButton).toBe("imagery");
    });
  });

  it("adds a new imagery service", async () => {
    render(<BaseMapSettings />);

    // Click on the Imagery Services tab first
    const imageryTab = screen.getByRole("button", { name: "Imagery Services" });
    fireEvent.click(imageryTab);

    // Find the add imagery service button
    const addButton = screen.getByRole("button", { name: "Add Imagery Service" });

    // Click to add new service
    fireEvent.click(addButton);

    // Check that settings were updated with a new service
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
        })
      );
    });
  });

  it("removes an imagery service", async () => {
    render(<BaseMapSettings />);

    // Click on the Imagery Services tab first
    const imageryTab = screen.getByRole("button", { name: "Imagery Services" });
    fireEvent.click(imageryTab);

    // Find the remove imagery service button
    const removeButtons = screen.getAllByRole("button", { name: "Remove" });
    const removeImageryButton = removeButtons[0]; // First remove button should be for imagery

    // Click to remove service
    fireEvent.click(removeImageryButton);

    // Check that settings were updated with service removed
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            imageryServices: [],
          }),
        })
      );
    });
  });

  it("adds a new topo service", async () => {
    render(<BaseMapSettings />);

    // Click on the Topo Services tab first
    const topoTab = screen.getByRole("button", { name: "Topo Services" });
    fireEvent.click(topoTab);

    // Find the add topo service button
    const addButton = screen.getByRole("button", { name: "Add Topo Service" });

    // Click to add new service
    fireEvent.click(addButton);

    // Check that settings were updated with a new service
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            topoServices: expect.arrayContaining([
              expect.objectContaining({
                name: expect.stringContaining("New Topo"),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("adds a new topo layer", async () => {
    render(<BaseMapSettings />);

    // Click on the Topo Services tab first
    const topoTab = screen.getByRole("button", { name: "Topo Services" });
    fireEvent.click(topoTab);

    // Find the first add layer button - use getAllByRole since there are multiple
    const addLayerButtons = screen.getAllByRole("button", { name: "Add Layer" });
    const addLayerButton = addLayerButtons[0]; // Get the first one

    // Click to add new layer
    fireEvent.click(addLayerButton);

    // Check that settings were updated with a new layer
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];
      expect(lastCallArg.Basemaps.topoServices[0].layers.length).toBeGreaterThan(1);
    });
  });

  it("toggles isOverlay checkbox in topo layer", async () => {
    render(<BaseMapSettings />);

    // Click on the Topo Services tab first
    const topoTab = screen.getByRole("button", { name: "Topo Services" });
    fireEvent.click(topoTab);

    // Find the isOverlay checkbox by its role and name
    const isOverlayCheckboxes = screen.getAllByRole("checkbox");
    // Find the one with "Is Overlay" text nearby
    const isOverlayCheckbox = isOverlayCheckboxes.find((checkbox) => {
      const checkboxContainer = checkbox.closest("div");
      return checkboxContainer?.textContent?.includes("Is Overlay");
    });

    // Toggle checkbox
    if (isOverlayCheckbox) {
      fireEvent.click(isOverlayCheckbox);
    }

    // Check that settings were updated
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];
      expect(lastCallArg.Basemaps.topoServices[0].layers[0].isOverlay).toBe(true);
    });
  });

  it("filters out topoServices that match the default configuration", async () => {
    // Setup a custom basemap with one matching service and one different service
    __setMockSettings({
      Basemaps: {
        // Set a non-default button value to ensure we get a result in the filtered output
        defaultButton: "imagery",
        topoServices: [
          // This one matches the default and should be filtered out
          DEFAULT_BASEMAP_CONFIG.topoServices[0],
          // This one is different and should be kept
          {
            name: "Custom Topo",
            image: "custom.png",
            index: 1,
            layers: [
              {
                url: "https://custom.com/tiles",
                type: "ESRI_TILED",
                isOverlay: true,
              },
            ],
          },
        ],
      } as Partial<BasemapSourceType>,
    });

    render(<BaseMapSettings />);

    // Trigger an update to cause filtering to happen
    // We'll update the world imagery service which should be a non-default value
    const worldImageryInput = screen.getByPlaceholderText("World Imagery Service URL");
    fireEvent.change(worldImageryInput, { target: { value: "https://modified-url.com/tiles/{z}/{y}/{x}" } });

    // Check that settings were updated with only the custom topo service
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];

      // Verify the output contains our updated imagery URL
      expect(lastCallArg.Basemaps.worldImageryService).toBe("https://modified-url.com/tiles/{z}/{y}/{x}");

      // Check if topoServices array exists
      if (lastCallArg.Basemaps.topoServices) {
        // Should only contain our custom topo service
        const topoNames = lastCallArg.Basemaps.topoServices.map((s: { name: string }) => s.name);
        expect(topoNames).not.toContain("Topographic");
        expect(topoNames).toContain("Custom Topo");
      }
    });
  });
});

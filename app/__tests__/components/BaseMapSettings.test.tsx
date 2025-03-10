import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BaseMapSettings from "@/components/BaseMapSettings";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();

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
  };
});

// Now we can import from the mock
const { __resetMockSettings } = jest.requireMock("@/stores/settingsStore");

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

    // Check that imagery is selected
    const imageryOption = screen.getByRole("option", { name: "Imagery" }) as HTMLOptionElement;
    expect(imageryOption.selected).toBeTruthy();

    // Check for the world imagery service URL
    expect(screen.getByDisplayValue("https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer")).toBeInTheDocument();
  });

  it("updates default button selection", async () => {
    render(<BaseMapSettings />);

    // Find the default button select by its role
    const defaultButtonSelect = screen.getByRole("combobox");

    // Change selection to "topo" instead of "streets" since that's an available option
    fireEvent.change(defaultButtonSelect, { target: { value: "topo" } });

    // Check that settings were updated
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            defaultButton: "topo",
          }),
        })
      );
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

    // Find the add layer button
    const addLayerButton = screen.getByRole("button", { name: "Add Layer" });

    // Click to add new layer
    fireEvent.click(addLayerButton);

    // Check that settings were updated with a new layer
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            topoServices: expect.arrayContaining([
              expect.objectContaining({
                layers: expect.arrayContaining([
                  expect.any(Object),
                  expect.objectContaining({
                    url: "",
                  }),
                ]),
              }),
            ]),
          }),
        })
      );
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
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Basemaps: expect.objectContaining({
            topoServices: expect.arrayContaining([
              expect.objectContaining({
                layers: expect.arrayContaining([
                  expect.objectContaining({
                    isOverlay: true,
                  }),
                ]),
              }),
            ]),
          }),
        })
      );
    });
  });
});

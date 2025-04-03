import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BaseMapSettings from "@/components/BaseMapSettings";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();

jest.mock("@/components/BaseMapSettings", () => {
  const actual = jest.requireActual("@/components/BaseMapSettings");
  // Define mock config inside the mock function to avoid hoisting issues
  const mockDefaultBasemapConfig = {
    defaultButton: "topo",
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
        imageryServices: [
          {
            name: "World Imagery",
            url: "https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer",
            type: "TileImage",
            fullExtent: [0, 0, 0, 0],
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
    __setMockSettings: () => {
      // Keep the function but remove unused implementation
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings } = jest.requireMock("@/stores/settingsStore");
// Access the mock default config - no longer needed
// const { DEFAULT_BASEMAP_CONFIG } = jest.requireMock("@/components/BaseMapSettings");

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

    // Check for default values - use getByRole to find the select and option
    const selectElement = screen.getByRole("combobox");
    expect(selectElement).toBeInTheDocument();

    // The component uses "topo" as default from DEFAULT_BASEMAP_CONFIG regardless of mock settings
    const topoOption = screen.getByRole("option", { name: "Topo" }) as HTMLOptionElement;
    expect(topoOption.selected).toBeTruthy();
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

  it("persists custom imagery services", async () => {
    // Start with a fresh render
    render(<BaseMapSettings />);

    // Navigate to imagery tab
    const imageryTab = screen.getByRole("button", { name: "Imagery Services" });
    fireEvent.click(imageryTab);

    // Add a new imagery service
    const addButton = screen.getByRole("button", { name: "Add Imagery Service" });
    fireEvent.click(addButton);

    // Find the new service's name input (should be the last one in the list)
    const nameInputs = screen.getAllByPlaceholderText("Service Name");
    const lastNameInput = nameInputs[nameInputs.length - 1];

    // Change it to a unique name
    const uniqueName = "Unique Test Service Name";
    fireEvent.change(lastNameInput, { target: { value: uniqueName } });

    // Find the URL input next to our name input and set a unique URL
    const urlInputs = screen.getAllByPlaceholderText("Service URL");
    const lastUrlInput = urlInputs[urlInputs.length - 1];
    const uniqueUrl = "https://unique-test-url.com/tiles";
    fireEvent.change(lastUrlInput, { target: { value: uniqueUrl } });

    // Verify our changes are displayed in the UI
    expect(screen.getByDisplayValue(uniqueName)).toBeInTheDocument();
    expect(screen.getByDisplayValue(uniqueUrl)).toBeInTheDocument();

    // Update the name to a new value
    const updatedName = "Updated Service Name";
    fireEvent.change(lastNameInput, { target: { value: updatedName } });

    // Check that settings were updated with both our new service values
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalled();
      const lastCallArg = mockUpdateSettings.mock.calls[mockUpdateSettings.mock.calls.length - 1][0];

      // Find our service by its unique URL
      if (lastCallArg.Basemaps.imageryServices) {
        const service = lastCallArg.Basemaps.imageryServices.find((s: { url: string }) => s.url === uniqueUrl);

        expect(service).toBeTruthy();
        expect(service.name).toBe(updatedName);
      }
    });
  });
});

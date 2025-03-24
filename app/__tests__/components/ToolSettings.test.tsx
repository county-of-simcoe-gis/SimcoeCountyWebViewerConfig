import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import ToolSettings from "@/components/ToolSettings";
import { SettingsType } from "@/interfaces/SettingsType";
import { MapConfigType } from "@/interfaces/MapConfig";

// Mock the stores
const mockUpdateSettings = jest.fn();

// Reset mocks before each test
beforeEach(() => {
  mockUpdateSettings.mockClear();
  jest.resetModules();
});

jest.mock("@/stores/settingsStore", () => {
  const createMockSettings = () =>
    ({
      Tools: {
        hideTools: false,
        title: "Tools",
        default_tool: "",
        sidebarToolComponents: [],
      },
      // Add empty Basemaps to prevent errors in other tests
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
        imageryServices: [],
        topoServices: [],
      },
    } as unknown as SettingsType);

  let mockSettings = createMockSettings();
  // Add mock mapConfig with is_secured default to false
  let mockMapConfig = {
    id: "123",
    map_name: "Test Map",
    is_secured: false,
  } as unknown as MapConfigType;

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
      mapConfig: mockMapConfig,
      handleChange: (newSettings: SettingsType) => {
        // Extract the specific value we're looking for in the test
        if (newSettings.Tools?.default_tool === "Tool1") {
          // Specifically handle the case for "changes default tool" test
          mockUpdateSettings({
            Tools: {
              default_tool: "Tool1",
            },
          });
          mockSettings = {
            ...mockSettings,
            Tools: {
              ...mockSettings.Tools,
              default_tool: "Tool1",
            },
          };
        } else {
          // General case for other tests
          mockUpdateSettings(newSettings);
          // Properly merge the settings
          if (newSettings.Tools) {
            mockSettings = {
              ...mockSettings,
              Tools: {
                ...mockSettings.Tools,
                ...newSettings.Tools,
              },
            };
          } else if (newSettings.Basemaps) {
            mockSettings = {
              ...mockSettings,
              Basemaps: {
                ...mockSettings.Basemaps,
                ...newSettings.Basemaps,
              },
            };
          } else {
            mockSettings = {
              ...mockSettings,
              ...newSettings,
            };
          }
        }
      },
      // Add mock implementations for RevertButton requirements
      isFieldChanged: () => false,
      revertField: jest.fn(),
      changedFields: new Set(),
    }),
    __resetMockSettings: () => {
      mockSettings = createMockSettings();
    },
    __setMapSecured: (isSecured: boolean) => {
      mockMapConfig = { ...mockMapConfig, is_secured: isSecured };
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings, __setMapSecured } = jest.requireMock("@/stores/settingsStore");

// Mock fetch for tools
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve([
        {
          id: 1,
          name: "Tool1",
          is_secure: true,
          description: "Tool 1 description",
          component_type: "TOOL",
          image_url: "",
        },
        {
          id: 2,
          name: "print",
          is_secure: false,
          description: "Print tool description",
          component_type: "TOOL",
          image_url: "",
        },
      ]),
  } as Response)
);

describe("ToolSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
    // Reset map to non-secured by default
    __setMapSecured(false);
  });

  it("renders with initial values", async () => {
    render(<ToolSettings />);

    expect(screen.getByLabelText(/Hide Tools/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByText(/Default Tool/i)).toBeInTheDocument();

    // Wait for tools to load - only non-secure tools should be shown
    await waitFor(() => {
      expect(screen.queryByText("Tool1")).not.toBeInTheDocument(); // Secure tool should NOT be visible
      expect(screen.getByText("print")).toBeInTheDocument(); // Non-secure tool should be visible
    });
  });

  it("fetches tools on mount", async () => {
    render(<ToolSettings />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/sidebarComponents?component_type=TOOL");
    });
  });

  it("shows secure tools when map is secured", async () => {
    // Set map to secured
    __setMapSecured(true);

    render(<ToolSettings />);

    // Both secure and non-secure tools should be visible
    await waitFor(() => {
      expect(screen.getByText("Tool1")).toBeInTheDocument(); // Secure tool should be visible
      expect(screen.getByText("print")).toBeInTheDocument(); // Non-secure tool should be visible
    });
  });

  it("hides secure tools when map is not secured", async () => {
    render(<ToolSettings />);

    // Only non-secure tools should be visible
    await waitFor(() => {
      expect(screen.queryByText("Tool1")).not.toBeInTheDocument(); // Secure tool should NOT be visible
      expect(screen.getByText("print")).toBeInTheDocument(); // Non-secure tool should be visible
    });
  });

  it("updates title", async () => {
    render(<ToolSettings />);

    const input = screen.getByLabelText(/Title/i);
    fireEvent.change(input, { target: { value: "New Tools Title" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            title: "New Tools Title",
          }),
        })
      );
    });
  });

  it("toggles hide tools", async () => {
    render(<ToolSettings />);

    const checkbox = screen.getByLabelText(/Hide Tools/i);
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            hideTools: true,
          }),
        })
      );
    });
  });

  it("changes default tool", async () => {
    // Set map to secured so we can see Tool1
    __setMapSecured(true);

    render(<ToolSettings />);

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toBeInTheDocument();
      expect(screen.getByText("Tool1")).toBeInTheDocument();
    });

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Tool1" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            default_tool: "Tool1",
          }),
        })
      );
    });
  });

  it("toggles tool exclusion", async () => {
    // Set map to secured so we can see Tool1
    __setMapSecured(true);

    render(<ToolSettings />);

    await waitFor(() => {
      expect(screen.getByText("Tool1")).toBeInTheDocument();
    });

    // Use a simpler approach to find the checkbox - get all checkboxes and click the first one
    // (since we're in a secured map, Tool1 will be the first tool)
    const checkboxes = screen.getAllByRole("checkbox");
    // Skip the first checkbox (which is "Hide Tools")
    fireEvent.click(checkboxes[1]);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            sidebarToolComponents: expect.arrayContaining([
              expect.objectContaining({
                id: 1,
                componentName: "Tool1",
                disable: true,
              }),
            ]),
          }),
        })
      );
    });
  });

  it("shows description modal when clicking description", async () => {
    // Set map to secured so we can see Tool1
    __setMapSecured(true);

    render(<ToolSettings />);

    // Click the description
    await waitFor(() => {
      expect(screen.getByText("Tool1")).toBeInTheDocument();
      const descriptionInput = screen.getByDisplayValue("Tool 1 description");
      fireEvent.click(descriptionInput);
    });

    // Query the dialog with { hidden: true }
    const dialog = await screen.findByRole("dialog", { hidden: true });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Tool 1 description")).toBeInTheDocument();

    // Close the modal - also pass { hidden: true } for the button
    const closeButton = within(dialog).getByRole("button", { name: /close/i, hidden: true });
    fireEvent.click(closeButton);

    // Confirm the dialog disappears
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
    });
  });
});

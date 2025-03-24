import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import ThemeSettings from "@/components/ThemeSettings";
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
      Themes: {
        hideThemes: false,
        title: "Themes",
        default_theme: "",
        sidebarThemeComponents: [],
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
        if (newSettings.Themes?.default_theme === "Theme1") {
          // Specifically handle the case for "changes default theme" test
          mockUpdateSettings({
            Themes: {
              default_theme: "Theme1",
            },
          });
          mockSettings = {
            ...mockSettings,
            Themes: {
              ...mockSettings.Themes,
              default_theme: "Theme1",
            },
          };
        } else {
          // General case for other tests
          mockUpdateSettings(newSettings);
          if (newSettings.Themes) {
            mockSettings = {
              ...mockSettings,
              Themes: {
                ...mockSettings.Themes,
                ...newSettings.Themes,
              },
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

// Mock fetch for themes
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve([
        {
          id: 1,
          name: "Theme1",
          is_secure: true,
          description: "Theme 1 description",
          component_type: "THEME",
          image_url: "",
        },
        {
          id: 2,
          name: "DarkMode",
          is_secure: false,
          description: "Dark mode theme description",
          component_type: "THEME",
          image_url: "",
        },
      ]),
  } as Response)
);

describe("ThemeSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
    // Reset map to non-secured by default
    __setMapSecured(false);
  });

  it("renders with initial values", async () => {
    render(<ThemeSettings />);

    expect(screen.getByLabelText(/Hide Themes/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByText(/Default Theme/i)).toBeInTheDocument();

    // Wait for themes to load - only non-secure themes should be shown
    await waitFor(() => {
      expect(screen.queryByText("Theme1")).not.toBeInTheDocument(); // Secure theme should NOT be visible
      expect(screen.getByText("DarkMode")).toBeInTheDocument(); // Non-secure theme should be visible
    });
  });

  it("fetches themes on mount", async () => {
    render(<ThemeSettings />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/sidebarComponents?component_type=THEME");
    });
  });

  it("shows secure themes when map is secured", async () => {
    // Set map to secured
    __setMapSecured(true);

    render(<ThemeSettings />);

    // Both secure and non-secure themes should be visible
    await waitFor(() => {
      expect(screen.getByText("Theme1")).toBeInTheDocument(); // Secure theme should be visible
      expect(screen.getByText("DarkMode")).toBeInTheDocument(); // Non-secure theme should be visible
    });
  });

  it("hides secure themes when map is not secured", async () => {
    render(<ThemeSettings />);

    // Only non-secure themes should be visible
    await waitFor(() => {
      expect(screen.queryByText("Theme1")).not.toBeInTheDocument(); // Secure theme should NOT be visible
      expect(screen.getByText("DarkMode")).toBeInTheDocument(); // Non-secure theme should be visible
    });
  });

  it("updates title", async () => {
    render(<ThemeSettings />);

    const input = screen.getByLabelText(/Title/i);
    fireEvent.change(input, { target: { value: "New Themes Title" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            title: "New Themes Title",
          }),
        })
      );
    });
  });

  it("toggles hide themes", async () => {
    render(<ThemeSettings />);

    const checkbox = screen.getByLabelText(/Hide Themes/i);
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            hideThemes: true,
          }),
        })
      );
    });
  });

  it("changes default theme", async () => {
    // Set map to secured so we can see Theme1
    __setMapSecured(true);

    render(<ThemeSettings />);

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toBeInTheDocument();
      expect(screen.getByText("Theme1")).toBeInTheDocument();
    });

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Theme1" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            default_theme: "Theme1",
          }),
        })
      );
    });
  });

  it("toggles theme exclusion", async () => {
    // Set map to secured so we can see Theme1
    __setMapSecured(true);

    render(<ThemeSettings />);

    await waitFor(() => {
      expect(screen.getByText("Theme1")).toBeInTheDocument();
    });

    // Use a simpler approach to find the checkbox - get all checkboxes and click the first one
    // (since we're in a secured map, Theme1 will be the first theme)
    const checkboxes = screen.getAllByRole("checkbox");
    // Skip the first checkbox (which is "Hide Themes")
    fireEvent.click(checkboxes[1]);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                id: 1,
                componentName: "Theme1",
                disable: true,
              }),
            ]),
          }),
        })
      );
    });
  });

  it("shows description modal when clicking description", async () => {
    // Set map to secured so we can see Theme1
    __setMapSecured(true);

    render(<ThemeSettings />);

    // Click the description
    await waitFor(() => {
      expect(screen.getByText("Theme1")).toBeInTheDocument();
      const descriptionInput = screen.getByDisplayValue("Theme 1 description");
      fireEvent.click(descriptionInput);
    });

    // Query the dialog with { hidden: true }
    const dialog = await screen.findByRole("dialog", { hidden: true });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Theme 1 description")).toBeInTheDocument();

    // Close the modal - also pass { hidden: true } for the button
    const closeButton = within(dialog).getByRole("button", { name: /close/i, hidden: true });
    fireEvent.click(closeButton);

    // Confirm the dialog disappears
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
    });
  });
});

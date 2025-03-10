import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import ThemeSettings from "@/components/ThemeSettings";
import { SettingsType } from "@/interfaces/SettingsType";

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

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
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
    }),
    __resetMockSettings: () => {
      mockSettings = createMockSettings();
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings } = jest.requireMock("@/stores/settingsStore");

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
  });

  it("renders with initial values", async () => {
    render(<ThemeSettings />);

    expect(screen.getByLabelText(/Hide Themes/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByText(/Default Theme/i)).toBeInTheDocument();

    // Wait for themes to load
    await waitFor(() => {
      expect(screen.getByText("Theme1")).toBeInTheDocument();
    });
  });

  it("fetches themes on mount", async () => {
    render(<ThemeSettings />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/sidebarComponents?component_type=THEME");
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
    render(<ThemeSettings />);

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toBeInTheDocument();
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
    render(<ThemeSettings />);

    await waitFor(() => {
      const excludeCheckbox = screen.getAllByLabelText(/Exclude/i)[0];
      fireEvent.click(excludeCheckbox);
    });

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
    render(<ThemeSettings />);

    // Click the description
    await waitFor(() => {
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

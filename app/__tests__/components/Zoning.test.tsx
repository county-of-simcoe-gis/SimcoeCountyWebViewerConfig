import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Zoning from "@/components/Zoning";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();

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
      handleChange: (newSettings: Partial<SettingsType>) => {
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
      },
    }),
    __resetMockSettings: () => {
      mockSettings = createMockSettings();
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings } = jest.requireMock("@/stores/settingsStore");

describe("Zoning Component", () => {
  const mockThemeComponent = {
    id: 1,
    componentName: "Zoning",
    disable: false,
    config: {
      themeColor: "#C9E7F9",
      termsUrl: "https://example.com/terms",
      byLawUrl: "https://example.com/bylaw",
      contactUsEmail: "contact@example.com",
      queryLayers: [
        {
          title: "Zoning",
          featureTitleColumn: "label",
          url: "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature&typeNames=simcoe:zoning&outputFormat=application/json",
          geom: "geom",
        },
      ],
    },
  };

  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
  });

  it("renders with initial values", () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    expect(screen.getByLabelText(/Theme Color/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Terms URL/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/By-Law URL/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contact Us Email/i)).toBeInTheDocument();
    expect(screen.getByText(/Query Layers/i)).toBeInTheDocument();
  });

  it("updates theme color", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const colorInput = screen.getByTestId("theme-color-input");
    fireEvent.change(colorInput, { target: { value: "#FF0000" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  themeColor: "#FF0000",
                }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("validates URL format", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Terms URL/i);
    fireEvent.change(input, { target: { value: "invalid-url" } });

    await waitFor(() => {
      expect(screen.getByText(/Invalid URL format/i)).toBeInTheDocument();
    });
  });

  it("validates HTTPS protocol", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Terms URL/i);
    fireEvent.change(input, { target: { value: "http://insecure-url.com" } });

    await waitFor(() => {
      expect(screen.getByText(/URL must start with https:\/\//i)).toBeInTheDocument();
    });
  });

  it("validates email format", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Contact Us Email/i);
    fireEvent.change(input, { target: { value: "invalid-email" } });

    await waitFor(() => {
      expect(screen.getByText(/Invalid email format/i)).toBeInTheDocument();
    });
  });

  it("adds a new query layer", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const addButton = screen.getByRole("button", { name: /Add Layer/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  queryLayers: expect.arrayContaining([
                    expect.anything(),
                    expect.objectContaining({
                      title: "New Layer",
                    }),
                  ]),
                }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("removes a query layer", async () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const removeButton = screen.getByRole("button", { name: /Remove/i });
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  queryLayers: expect.arrayContaining([]),
                }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("calls onClose when close button is clicked", () => {
    render(<Zoning themeName="Zoning" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const closeButton = screen.getByRole("button", { name: /Close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});

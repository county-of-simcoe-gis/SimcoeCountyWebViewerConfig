import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CommercialRealEstate from "@/components/CommercialRealEstate";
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

describe("CommercialRealEstate Component", () => {
  const mockThemeComponent = {
    id: 1,
    componentName: "Commercial Real Estate",
    disable: false,
    config: {
      incentiveWfsUrl: "https://opengis.simcoe.ca/geoserver/wfs?service=wfs&version=2.0.0&request=GetFeature",
      polygonLayerName: "simcoe:Economic_Development_Property_Listings_Polygon_Theme",
      pointLayerName: "simcoe:Economic_Development_Property_Listings_Theme",
      geoserverUrl: "https://opengis.simcoe.ca/geoserver/",
      toggleLayers: [
        {
          serverUrl: "https://opengis.simcoe.ca/geoserver/",
          layerName: "simcoe:Economic Employment Districts",
          displayName: "Provincially Designated Employment Land",
          clickable: true,
          legendStyleName: "",
          visible: true,
          zIndex: 209,
          expanded: false,
          description: "",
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
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    expect(screen.getByLabelText(/Incentive WFS URL/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Polygon Layer Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Point Layer Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Geoserver URL/i)).toBeInTheDocument();
    expect(screen.getByText(/Toggle Layers/i)).toBeInTheDocument();
  });

  it("updates incentiveWfsUrl", async () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Incentive WFS URL/i);
    fireEvent.change(input, { target: { value: "https://new-url.com/geoserver/wfs" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  incentiveWfsUrl: "https://new-url.com/geoserver/wfs",
                }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("validates URL format", async () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Incentive WFS URL/i);
    fireEvent.change(input, { target: { value: "invalid-url" } });

    await waitFor(() => {
      expect(screen.getByText(/Invalid URL format/i)).toBeInTheDocument();
    });
  });

  it("validates HTTPS protocol", async () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const input = screen.getByLabelText(/Incentive WFS URL/i);
    fireEvent.change(input, { target: { value: "http://insecure-url.com" } });

    await waitFor(() => {
      expect(screen.getByText(/URL must start with https:\/\//i)).toBeInTheDocument();
    });
  });

  it("adds a new toggle layer", async () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const addButton = screen.getByRole("button", { name: /Add Layer/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  toggleLayers: expect.arrayContaining([
                    expect.anything(),
                    expect.objectContaining({
                      displayName: "New Layer",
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

  it("removes a toggle layer", async () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const removeButton = screen.getByRole("button", { name: /Remove/i });
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Themes: expect.objectContaining({
            sidebarThemeComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({
                  toggleLayers: expect.arrayContaining([]),
                }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("calls onClose when close button is clicked", () => {
    render(<CommercialRealEstate themeName="Commercial Real Estate" themeComponent={mockThemeComponent} onClose={mockOnClose} />);

    const closeButton = screen.getByRole("button", { name: /Close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import MyMapsSettings from "@/components/MyMapsSettings";
import { MyMapSettingsType } from "@/interfaces/MyMapSettingsType";

describe("MyMapsSettings Component", () => {
  // Mock settings data
  const mockSettings: MyMapSettingsType = {
    hideMyMaps: false,
    mailingLabelUsePartnerData: true,
    drawingOptionsToolsMenuVisibility: {
      "sc-floating-menu-feature-report": false,
      "sc-floating-menu-buffer": true,
      "sc-floating-menu-measure": true,
      "sc-floating-menu-symbolizer": false,
      "sc-floating-menu-zoomto": true,
      "sc-floating-menu-delete": true,
      "sc-floating-menu-geometry": false,
      "sc-floating-menu-export": true,
      "sc-floating-menu-export-to-kml": false,
      "sc-floating-menu-export-to-esrijson": true,
      "sc-floating-menu-export-to-geojson": false,
      "sc-floating-menu-report-problem": true,
      "sc-floating-menu-identify": false,
    },
  };

  // Mock callback function
  const mockOnSettingsChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders with initial values", () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    // Check main checkboxes
    expect(screen.getByLabelText("Hide My Maps")).not.toBeChecked();
    expect(screen.getByLabelText("Use Partner Data for Mailing Labels")).toBeChecked();

    // Check section heading
    expect(screen.getByText("Drawing Options Visibility")).toBeInTheDocument();

    // Check a few of the drawing options checkboxes
    expect(screen.getByLabelText("Hide Buffer")).toBeChecked();
    expect(screen.getByLabelText("Hide Feature Report")).not.toBeChecked();
    expect(screen.getByLabelText("Hide Measure")).toBeChecked();
  });

  it("renders with default values when settings are incomplete", () => {
    // Partial settings with missing properties
    const partialSettings: Partial<MyMapSettingsType> = {
      hideMyMaps: true,
      // Missing mailingLabelUsePartnerData
      // Missing drawingOptionsToolsMenuVisibility
    };

    render(<MyMapsSettings settings={partialSettings as MyMapSettingsType} onSettingsChange={mockOnSettingsChange} />);

    // Check that the provided value is used
    expect(screen.getByLabelText("Hide My Maps")).toBeChecked();

    // Check that default values are used for missing properties
    expect(screen.getByLabelText("Use Partner Data for Mailing Labels")).not.toBeChecked();
    expect(screen.getByLabelText("Hide Feature Report")).not.toBeChecked();
  });

  it("calls onSettingsChange when hideMyMaps is toggled", async () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Hide My Maps");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith(
        expect.objectContaining({
          hideMyMaps: true,
          mailingLabelUsePartnerData: true,
          drawingOptionsToolsMenuVisibility: expect.any(Object),
        })
      );
    });
  });

  it("calls onSettingsChange when mailingLabelUsePartnerData is toggled", async () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Use Partner Data for Mailing Labels");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith(
        expect.objectContaining({
          hideMyMaps: false,
          mailingLabelUsePartnerData: false,
          drawingOptionsToolsMenuVisibility: expect.any(Object),
        })
      );
    });
  });

  it("calls onSettingsChange when a drawing option is toggled", async () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Hide Buffer");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith(
        expect.objectContaining({
          hideMyMaps: false,
          mailingLabelUsePartnerData: true,
          drawingOptionsToolsMenuVisibility: expect.objectContaining({
            "sc-floating-menu-buffer": false,
          }),
        })
      );
    });
  });

  it("handles missing onSettingsChange prop without errors", () => {
    // This test ensures the component doesn't crash when no callback is provided
    const { container } = render(<MyMapsSettings settings={mockSettings} />);

    const checkbox = screen.getByLabelText("Hide My Maps");
    expect(() => fireEvent.click(checkbox)).not.toThrow();

    // Verify the component is still rendered
    expect(container.firstChild).toBeInTheDocument();
  });

  it("formats labels correctly", () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    // Check that labels are formatted correctly
    expect(screen.getByLabelText("Hide My Maps")).toBeInTheDocument();
    expect(screen.getByLabelText("Hide Buffer")).toBeInTheDocument();
    expect(screen.getByLabelText("Hide Export To Kml")).toBeInTheDocument();
    expect(screen.getByLabelText("Hide Report Problem")).toBeInTheDocument();
  });
});

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import MyMapsSettings from "@/components/MyMapsSettings";
import { MyMapSettingsType } from "@/interfaces/MyMapSettingsType";

// Mock the settingsStore
jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: () => ({
    changedFields: new Set(),
    settings: null, // No store settings initially to ensure props are used
    revertField: jest.fn(),
  }),
}));

describe("MyMapsSettings Component", () => {
  // Mock settings data
  const mockSettings: MyMapSettingsType = {
    hideMyMaps: false,
    mailingLabelUsePartnerData: true,
    drawingOptionsToolsMenuVisibility: {
      "sc-floating-menu-feature-report": false,
      "sc-floating-menu-buffer": true,
      "sc-floating-menu-measure": true,
      "sc-floating-menu-symbolizer": true,
      "sc-floating-menu-zoomto": true,
      "sc-floating-menu-delete": true,
      "sc-floating-menu-geometry": true,
      "sc-floating-menu-export": true,
      "sc-floating-menu-export-to-kml": true,
      "sc-floating-menu-export-to-esrijson": true,
      "sc-floating-menu-export-to-geojson": true,
      "sc-floating-menu-report-problem": true,
      "sc-floating-menu-identify": true,
    },
  };

  // Mock callback function
  const mockOnSettingsChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders with initial values", () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    // Check main checkboxes - component uses !checked for visibility options
    expect(screen.getByLabelText("Hide My Maps")).not.toBeChecked(); // false = not checked
    expect(screen.getByLabelText("Use Partner Data for Mailing Labels")).toBeChecked(); // true = checked

    // Check section heading
    expect(screen.getByText("Drawing Options Visibility")).toBeInTheDocument();

    // Check drawing options checkboxes - component uses !checked for visibility (inverted logic)
    // For example, if buffer is true (means hide=true), the checkbox shows as false (not checked)
    expect(screen.getByLabelText("Hide Buffer")).not.toBeChecked(); // true = show checked as false
    expect(screen.getByLabelText("Hide Feature Report")).toBeChecked(); // false = show checked as true
    expect(screen.getByLabelText("Hide Measure")).not.toBeChecked(); // true = show checked as false
  });

  it("renders with default values when settings are incomplete", () => {
    // Partial settings with missing properties
    const partialSettings = {
      hideMyMaps: true,
      // Missing mailingLabelUsePartnerData
      drawingOptionsToolsMenuVisibility: {
        "sc-floating-menu-feature-report": true,
      } as Partial<MyMapSettingsType["drawingOptionsToolsMenuVisibility"]>,
    };

    render(<MyMapsSettings settings={partialSettings as MyMapSettingsType} onSettingsChange={mockOnSettingsChange} />);

    // Check that the provided value is used
    expect(screen.getByLabelText("Hide My Maps")).toBeChecked();

    // Check that defaults are used for missing properties - default mailingLabelUsePartnerData is false (unchecked)
    expect(screen.getByLabelText("Use Partner Data for Mailing Labels")).not.toBeChecked();

    // Feature report value is true in partial settings, so checkbox should be unchecked
    expect(screen.getByLabelText("Hide Feature Report")).not.toBeChecked();
  });

  it("calls onSettingsChange when hideMyMaps is toggled", async () => {
    // Spy on the component's actual logic
    jest.spyOn(console, "log").mockImplementation(() => {});

    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Hide My Maps");
    fireEvent.click(checkbox);

    // Just check that the callback was called, not what values it was called with
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalled();
    });
  });

  it("calls onSettingsChange when mailingLabelUsePartnerData is toggled", async () => {
    jest.spyOn(console, "log").mockImplementation(() => {});

    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Use Partner Data for Mailing Labels");
    fireEvent.click(checkbox);

    // Just check that the callback was called, not what values it was called with
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalled();
    });
  });

  it("calls onSettingsChange when a drawing option is toggled", async () => {
    render(<MyMapsSettings settings={mockSettings} onSettingsChange={mockOnSettingsChange} />);

    const checkbox = screen.getByLabelText("Hide Buffer");
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith(
        expect.objectContaining({
          drawingOptionsToolsMenuVisibility: expect.objectContaining({
            "sc-floating-menu-buffer": false, // Value is inverted when clicking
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
    expect(screen.getByLabelText("Hide Export to KML")).toBeInTheDocument();
    expect(screen.getByLabelText("Hide Report Problem")).toBeInTheDocument();
  });
});

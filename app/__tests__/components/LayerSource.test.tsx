import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import LayerSource from "@/components/LayerSource";

// Add mock for URLInput component
jest.mock("@/components/URLInput", () => ({
  __esModule: true,
  default: ({ value, onChange }: { value?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <input data-testid="url-input" aria-label="URL input" value={value || ""} onChange={onChange} />
  ),
}));

describe("LayerSource Component", () => {
  test("renders basic component with empty source", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    // Verify the type select element is rendered
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    expect(typeSelect).toBeInTheDocument();

    // Verify that the URLInput is rendered
    const urlInput = screen.getByTestId("url-input");
    expect(urlInput).toBeInTheDocument();
  });

  test("calls onSave when type changes", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    // Update type to "layer"
    fireEvent.change(typeSelect, { target: { value: "layer" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ type: "layer" }));
  });

  test('renders layer-specific fields when type is "layer"', () => {
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      name: "Test Name",
      layerName: "TestLayer",
      sourceType: "WMTS" as const,
      projection: "EPSG:4326",
      source: "WMTS" as const,
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} />);

    // Check for "Name" input
    const nameInput = screen.getByPlaceholderText("Enter name") as HTMLInputElement;
    expect(nameInput).toHaveValue("Test Name");

    // Check for "Layer Name" input
    const layerNameInput = screen.getByPlaceholderText("Enter layer name") as HTMLInputElement;
    expect(layerNameInput).toHaveValue("TestLayer");

    // Check for "Projection" input
    const projectionInput = screen.getByPlaceholderText("e.g., EPSG:4326") as HTMLInputElement;
    expect(projectionInput).toHaveValue("EPSG:4326");

    // Check for "Source Type" select (using label text)
    const sourceTypeSelect = screen.getByLabelText("Source Type") as HTMLSelectElement;
    expect(sourceTypeSelect).toBeInTheDocument();
  });

  test('renders arcgis-specific field when type is "arcgis"', () => {
    const source = {
      type: "arcgis" as const,
      layerUrl: "http://example.com/arcgis",
      descriptionOverride: "Override description",
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} />);

    const descriptionInput = screen.getByPlaceholderText("e.g., #Category=Labels") as HTMLInputElement;
    expect(descriptionInput).toHaveValue("Override description");
  });

  test('renders geoserver-specific field when type is "geoserver"', () => {
    const source = {
      type: "geoserver" as const,
      layerUrl: "http://example.com/geoserver",
      urlType: "root" as const,
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} />);

    const urlTypeInput = screen.getByPlaceholderText("e.g., root") as HTMLInputElement;
    expect(urlTypeInput).toHaveValue("root");
  });

  test("updates layer URL and calls onSave when URLInput changes", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    const urlInput = screen.getByTestId("url-input") as HTMLInputElement;
    fireEvent.change(urlInput, { target: { value: "http://newurl.com" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ layerUrl: "http://newurl.com" }));
  });

  test("checkbox changes call onSave appropriately", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    // Secured Checkbox
    const securedCheckbox = screen.getByLabelText("Secured") as HTMLInputElement;
    expect(securedCheckbox.checked).toBe(false);
    fireEvent.click(securedCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ secure: true }));

    // Primary Checkbox
    const primaryCheckbox = screen.getByLabelText("Primary") as HTMLInputElement;
    fireEvent.click(primaryCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ primary: true }));
  });

  test("updates source type and renders source selection options", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    // Set type to "layer"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "layer" } });

    // Change Source Type to "ImageArcGISRest"
    const sourceTypeSelect = screen.getByLabelText("Source Type") as HTMLSelectElement;
    fireEvent.change(sourceTypeSelect, { target: { value: "ImageArcGISRest" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ sourceType: "ImageArcGISRest" }));

    // Now the Source select should appear
    const sourceSelect = screen.getByTitle("Select source") as HTMLSelectElement;
    expect(sourceSelect).toBeInTheDocument();

    // Change the Source value to "rest"
    fireEvent.change(sourceSelect, { target: { value: "rest" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ source: "rest" }));
  });
});

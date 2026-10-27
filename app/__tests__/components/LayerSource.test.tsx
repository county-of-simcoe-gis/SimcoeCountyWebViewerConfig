import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import LayerSource from "@/components/LayerSource";
import { useSession } from "next-auth/react";

// Mock next-auth
jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

// Add mock for URLInput component
jest.mock("@/components/URLInput", () => ({
  __esModule: true,
  default: ({ value, onChange }: { value?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <input data-testid="url-input" aria-label="URL input" value={value || ""} onChange={onChange} />
  ),
}));

describe("LayerSource Component", () => {
  beforeEach(() => {
    // Mock useSession to return a session with admin role
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["admin"],
        },
      },
      status: "authenticated",
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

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
      tiled: true,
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

    // Check for "Tiled" checkbox
    const tiledCheckbox = screen.getByLabelText("Tiled") as HTMLInputElement;
    expect(tiledCheckbox).toBeInTheDocument();
    expect(tiledCheckbox.checked).toBe(true);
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

    // Check for "Ignore Layer Groups" checkbox instead of text input
    const ignoreLayerGroupsCheckbox = screen.getByLabelText("Ignore Layer Groups") as HTMLInputElement;
    expect(ignoreLayerGroupsCheckbox).toBeInTheDocument();
    expect(ignoreLayerGroupsCheckbox.checked).toBe(true);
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

  test("updates source type and automatically sets source value", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    // Set type to "layer"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "layer" } });

    // Change Source Type to "ImageArcGISRest"
    const sourceTypeSelect = screen.getByLabelText("Source Type") as HTMLSelectElement;
    fireEvent.change(sourceTypeSelect, { target: { value: "ImageArcGISRest" } });

    // Verify both sourceType and source are set correctly
    expect(onSaveMock).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: "ImageArcGISRest",
        source: "rest",
      }),
    );
  });

  test("sets FeatureArcGISRest source type with rest source", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "layer" } });

    const sourceTypeSelect = screen.getByLabelText("Source Type") as HTMLSelectElement;
    fireEvent.change(sourceTypeSelect, { target: { value: "FeatureArcGISRest" } });

    expect(onSaveMock).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: "FeatureArcGISRest",
        source: "rest",
      }),
    );
  });

  test("handles tiled checkbox for layer type", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    const tiledCheckbox = screen.getByLabelText("Tiled") as HTMLInputElement;
    expect(tiledCheckbox.checked).toBe(false);

    fireEvent.click(tiledCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ tiled: true }));
  });

  test("displays saved legend URL for layer type", () => {
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      legendUrl: "http://example.com/legend.png",
    };
    render(<LayerSource source={source} />);

    const legendInput = screen.getByLabelText("Legend URL") as HTMLInputElement;
    expect(legendInput).toHaveValue("http://example.com/legend.png");
  });

  test("calls onSave with legendUrl when legend URL changes", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    fireEvent.change(screen.getByLabelText("Legend URL"), { target: { value: "http://example.com/legend.png" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ legendUrl: "http://example.com/legend.png" }));
  });

  test("clears legendUrl when legend URL is emptied", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      legendUrl: "http://example.com/legend.png",
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    fireEvent.change(screen.getByLabelText("Legend URL"), { target: { value: "" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ legendUrl: undefined }));
  });

  test("does not render legend URL for arcgis type", () => {
    const source = {
      type: "arcgis" as const,
      layerUrl: "http://example.com/arcgis",
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} />);

    expect(screen.queryByLabelText("Legend URL")).not.toBeInTheDocument();
  });

  test("handles layer groups functionality", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      groups: ["Group1", "Group2"],
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    // Check that existing groups are displayed
    expect(screen.getByText("Group1")).toBeInTheDocument();
    expect(screen.getByText("Group2")).toBeInTheDocument();

    // Add a new group
    const groupInput = screen.getByPlaceholderText("Add group and press Enter") as HTMLInputElement;
    fireEvent.change(groupInput, { target: { value: "Group3" } });
    fireEvent.keyDown(groupInput, { key: "Enter" });

    // Check that onSave was called with the updated groups
    expect(onSaveMock).toHaveBeenCalledWith(
      expect.objectContaining({
        groups: expect.arrayContaining(["Group1", "Group2", "Group3"]),
      }),
    );
  });

  test("handles geoserver urlType checkbox", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "geoserver" as const,
      layerUrl: "http://example.com/geoserver",
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    const ignoreLayerGroupsCheckbox = screen.getByLabelText("Ignore Layer Groups") as HTMLInputElement;
    expect(ignoreLayerGroupsCheckbox.checked).toBe(false);

    fireEvent.click(ignoreLayerGroupsCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ urlType: "root" }));

    // Click again to uncheck
    fireEvent.click(ignoreLayerGroupsCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ urlType: undefined }));
  });

  test("shows confirmation dialog when changing type with existing data", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      name: "Test Name",
      layerName: "TestLayer",
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    // Change type from "layer" to "arcgis"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "arcgis" } });

    // Verify confirmation dialog appears
    expect(screen.getByText("Change Layer Source Type?")).toBeInTheDocument();
    expect(screen.getByText("Changing the layer source type will clear all type-specific fields. Are you sure you want to continue?")).toBeInTheDocument();

    // Verify that onSave has not been called yet with the new type
    expect(onSaveMock).not.toHaveBeenCalledWith(expect.objectContaining({ type: "arcgis" }));
  });

  test("cancels type change when user clicks Cancel in confirmation dialog", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      name: "Test Name",
      secure: false,
      primary: false,
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    // Change type from "layer" to "arcgis"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "arcgis" } });

    // Click Cancel in the confirmation dialog
    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    // Verify that the confirmation dialog is closed
    expect(screen.queryByText("Change Layer Source Type?")).not.toBeInTheDocument();

    // Verify that the type has not changed
    expect(typeSelect.value).toBe("layer");

    // Verify that onSave has not been called with the new type
    expect(onSaveMock).not.toHaveBeenCalledWith(expect.objectContaining({ type: "arcgis" }));
  });

  test("confirms type change when user clicks Confirm in confirmation dialog", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      name: "Test Name",
      layerName: "TestLayer",
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      secure: true,
      primary: false,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    // Change type from "layer" to "arcgis"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "arcgis" } });

    // Click Confirm in the confirmation dialog
    const confirmButton = screen.getByText("Confirm");
    fireEvent.click(confirmButton);

    // Verify that the confirmation dialog is closed
    expect(screen.queryByText("Change Layer Source Type?")).not.toBeInTheDocument();

    // Verify that onSave has been called with the new type and only common fields
    expect(onSaveMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "arcgis",
        layerUrl: "http://example.com",
        secure: true,
        primary: false,
      }),
    );

    // Verify that layer-specific fields are NOT present in the saved object
    const savedObject = onSaveMock.mock.calls[onSaveMock.mock.calls.length - 1][0];
    expect(savedObject).not.toHaveProperty("name");
    expect(savedObject).not.toHaveProperty("layerName");
    expect(savedObject).not.toHaveProperty("sourceType");
    expect(savedObject).not.toHaveProperty("source");
  });

  test("does not show confirmation when setting type for the first time", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    // Set type to "layer" for the first time
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "layer" } });

    // Verify that no confirmation dialog appears
    expect(screen.queryByText("Change Layer Source Type?")).not.toBeInTheDocument();

    // Verify that onSave has been called with the new type
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ type: "layer" }));
  });

  test("clears type-specific fields when changing from layer to arcgis type after confirmation", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      name: "Test Name",
      layerName: "TestLayer",
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      projection: "EPSG:4326",
      tiled: true,
      groups: ["Group1"],
      secure: true,
      primary: true,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    // Change type from "layer" to "arcgis"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "arcgis" } });

    // Click Confirm in the confirmation dialog
    const confirmButton = screen.getByText("Confirm");
    fireEvent.click(confirmButton);

    // Verify that layer-specific fields are cleared but common fields remain
    expect(onSaveMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "arcgis",
        layerUrl: "http://example.com",
        secure: true,
        primary: true,
      }),
    );

    // Verify that layer-specific fields are NOT present in the saved object
    const savedObject = onSaveMock.mock.calls[onSaveMock.mock.calls.length - 1][0];
    expect(savedObject).not.toHaveProperty("name");
    expect(savedObject).not.toHaveProperty("layerName");
    expect(savedObject).not.toHaveProperty("sourceType");
    expect(savedObject).not.toHaveProperty("source");
    expect(savedObject).not.toHaveProperty("projection");
    expect(savedObject).not.toHaveProperty("tiled");
    expect(savedObject).not.toHaveProperty("groups");
  });

  test("updates the type select value during pending confirmation", () => {
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com",
      sourceType: "WMTS" as const,
      source: "WMTS" as const,
      secure: false,
      primary: false,
    };
    render(<LayerSource source={source} />);

    // Change type from "layer" to "arcgis"
    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "arcgis" } });

    // Verify that the select shows the pending value during confirmation
    expect(typeSelect.value).toBe("arcgis");

    // Click Cancel in the confirmation dialog
    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    // Verify that the select reverts to the original value after cancellation
    expect(typeSelect.value).toBe("layer");
  });

  test("folder color picker shows the default when unset and saves the picked color", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    const picker = screen.getByLabelText("Folder Color") as HTMLInputElement;
    expect(picker.value).toBe("#e3b778");
    fireEvent.change(picker, { target: { value: "#123456" } });
    expect(onSaveMock).toHaveBeenLastCalledWith(expect.objectContaining({ folderColor: "#123456" }));
  });

  test("editing a source drops the legacy useRedFolder flag", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "arcgis" as const,
      layerUrl: "http://example.com/arcgis",
      secure: false,
      primary: false,
      useRedFolder: true,
      folderColor: "#cc0000",
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    expect((screen.getByLabelText("Folder Color") as HTMLInputElement).value).toBe("#cc0000");
    fireEvent.click(screen.getByLabelText("Secured"));
    const saved = onSaveMock.mock.calls[0][0];
    expect(saved).toEqual(expect.objectContaining({ folderColor: "#cc0000", secure: true }));
    expect(saved).not.toHaveProperty("useRedFolder");
  });

  test("folder color reset removes folderColor", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "arcgis" as const,
      layerUrl: "http://example.com/arcgis",
      secure: false,
      primary: false,
      folderColor: "#123456",
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onSaveMock.mock.calls[0][0].folderColor).toBeUndefined();
  });

  test("show all fields checkbox calls onSave", () => {
    const onSaveMock = jest.fn();
    render(<LayerSource onSave={onSaveMock} />);

    const showAllFieldsCheckbox = screen.getByLabelText("Show all fields in results") as HTMLInputElement;
    expect(showAllFieldsCheckbox.checked).toBe(false);
    fireEvent.click(showAllFieldsCheckbox);
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ showAllFields: true }));
  });

  test("show all fields is preserved when changing source type after confirmation", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "arcgis" as const,
      layerUrl: "http://example.com/arcgis",
      secure: false,
      primary: false,
      showAllFields: true,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    const typeSelect = screen.getByTitle("Select layer source type") as HTMLSelectElement;
    fireEvent.change(typeSelect, { target: { value: "geoserver" } });
    fireEvent.click(screen.getByText("Confirm"));

    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ type: "geoserver", showAllFields: true }));
  });

  test("shows label field only for FeatureArcGISRest sources", () => {
    const featureSource = {
      type: "layer" as const,
      layerUrl: "http://example.com/FeatureServer/0",
      secure: false,
      primary: false,
      sourceType: "FeatureArcGISRest" as const,
      source: "rest" as const,
      labelField: "NAME",
    };
    const { unmount } = render(<LayerSource source={featureSource} />);
    expect(screen.getByLabelText("Label Field")).toHaveValue("NAME");
    unmount();

    render(<LayerSource source={{ ...featureSource, sourceType: "ImageArcGISRest" as const, source: "rest" as const }} />);
    expect(screen.queryByLabelText("Label Field")).not.toBeInTheDocument();
  });

  test("calls onSave with labelField when label field changes", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com/FeatureServer/0",
      secure: false,
      primary: false,
      sourceType: "FeatureArcGISRest" as const,
      source: "rest" as const,
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    fireEvent.change(screen.getByLabelText("Label Field"), { target: { value: "NAME" } });
    expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({ labelField: "NAME" }));

    fireEvent.change(screen.getByLabelText("Label Field"), { target: { value: "" } });
    expect(onSaveMock).toHaveBeenLastCalledWith(expect.objectContaining({ labelField: undefined }));
  });

  test("clears labelField when source type changes away from FeatureArcGISRest", () => {
    const onSaveMock = jest.fn();
    const source = {
      type: "layer" as const,
      layerUrl: "http://example.com/FeatureServer/0",
      secure: false,
      primary: false,
      sourceType: "FeatureArcGISRest" as const,
      source: "rest" as const,
      labelField: "NAME",
    };
    render(<LayerSource source={source} onSave={onSaveMock} />);

    fireEvent.change(screen.getByLabelText("Source Type"), { target: { value: "ImageArcGISRest" } });
    const saved = onSaveMock.mock.calls[onSaveMock.mock.calls.length - 1][0];
    expect(saved.sourceType).toBe("ImageArcGISRest");
    expect(saved.labelField).toBeUndefined();
  });
});

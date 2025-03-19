/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { ReactNode } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import LayerSettings from "@/components/LayerSettings";
import type { LayerSettingsType } from "@/interfaces/LayerSettingsType";

// The mock settings and handleChange that our store hook will return.
let mockSettings: { Layers: LayerSettingsType };
const mockHandleChange = jest.fn();

// Mock the settingsStore hook.
jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: () => ({
    settings: mockSettings,
    handleChange: mockHandleChange,
    // Add mock implementations for RevertButton requirements
    isFieldChanged: () => false,
    revertField: jest.fn(),
    changedFields: new Set(),
  }),
}));

// Mock CollapsiblePanel to simply render its title and children.
jest.mock("@/components/CollapsiblePanel", () => {
  const CollapsiblePanel = ({ title, children }: any) => (
    <div data-testid="collapsible-panel">
      <strong>{title}</strong>
      {children}
    </div>
  );
  CollapsiblePanel.displayName = "CollapsiblePanel";
  return CollapsiblePanel;
});

// Mock LayerSource so that onSave can be simulated.
jest.mock("@/components/LayerSource", () => {
  const LayerSource = ({ source, onSave }: any) => (
    <div data-testid="layer-source">
      LayerSource Component - {source.layerUrl}
      <button data-testid="save-button" onClick={() => onSave({ ...source, layerUrl: "updated" })}>
        Save
      </button>
    </div>
  );
  LayerSource.displayName = "LayerSource";
  return LayerSource;
});

interface ReorderableListProps {
  items: unknown[];
  renderItem: (item: unknown, index: number) => ReactNode;
}

jest.mock("@/components/ReorderableList", () => {
  const ReorderableList = ({ items, renderItem }: ReorderableListProps) => (
    <div data-testid="reorderable-list">
      {items.map((item, index) => (
        <div key={index} data-testid="source-item">
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
  ReorderableList.displayName = "ReorderableList";
  return ReorderableList;
});

interface RevertButtonProps {
  field: string;
}

jest.mock("@/components/RevertButton", () => {
  const RevertButton = (props: RevertButtonProps) => <span data-testid="revert-button">{props.field}</span>;
  RevertButton.displayName = "RevertButton";
  return RevertButton;
});

// Mock PreviewLayers component
jest.mock("@/components/previewLayers/PreviewLayers", () => {
  const PreviewLayers = ({ sources, tocType }: any) => (
    <div data-testid="preview-layers">
      Preview Layers Component
      <div>Source Count: {sources?.length || 0}</div>
      <div>TOC Type: {tocType || "LIST"}</div>
      <button data-testid="preview-refresh-button">Refresh Preview</button>
    </div>
  );
  PreviewLayers.displayName = "PreviewLayers";
  return PreviewLayers;
});

describe("LayerSettings Component", () => {
  beforeEach(() => {
    // Reinitialize the mock settings for each test.
    mockSettings = {
      Layers: {
        hideLayers: false,
        tocType: "FOLDER",
        sources: [
          {
            type: "layer",
            layerUrl: "http://example.com",
            primary: false,
            secure: false,
            name: "Test Layer",
            sourceType: "WMTS",
            source: "WMTS",
          },
        ],
      },
    };
    mockHandleChange.mockClear();
  });

  test("renders display options and layer sources panels", () => {
    render(<LayerSettings />);

    // Check that Display Options Panel is rendered.
    expect(screen.getByText("Display Options")).toBeInTheDocument();
    expect(screen.getByLabelText("Hide layers toggle")).toBeInTheDocument();
    expect(screen.getByLabelText("Table of contents type selector")).toBeInTheDocument();

    // Check that Layer Sources Panel is rendered.
    expect(screen.getByText("Layer Sources")).toBeInTheDocument();
    expect(screen.getByText("Sources")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add Source/i })).toBeInTheDocument();
  });

  test("changes toggle for hideLayers", () => {
    render(<LayerSettings />);
    const hideLayersCheckbox = screen.getByLabelText("Hide layers toggle") as HTMLInputElement;
    // Simulate toggling the checkbox.
    fireEvent.click(hideLayersCheckbox);

    expect(mockHandleChange).toHaveBeenCalled();
    const callArg = mockHandleChange.mock.calls[0][0];
    expect(callArg.Layers.hideLayers).toBe(true);
  });

  test("changes tocType via select dropdown", () => {
    render(<LayerSettings />);
    const tocSelect = screen.getByLabelText("Table of contents type selector") as HTMLSelectElement;
    fireEvent.change(tocSelect, { target: { value: "LIST" } });

    expect(mockHandleChange).toHaveBeenCalled();
    const callArg = mockHandleChange.mock.calls[0][0];
    expect(callArg.Layers.tocType).toBe("LIST");
  });

  test("allows editing a source", () => {
    render(<LayerSettings />);

    // Initially, no editing interface should be shown.
    expect(screen.queryByTestId("layer-source")).not.toBeInTheDocument();

    // Click the edit button for the existing source.
    // The button toggles based on title ("Edit source" vs "Close edit").
    const editButton = screen.getByTitle("Edit source");
    fireEvent.click(editButton);

    // The editing component (LayerSource) should now be rendered.
    expect(screen.getByTestId("layer-source")).toBeInTheDocument();

    // Click the same button (now titled "Close edit") to cancel editing.
    const closeEditButton = screen.getByTitle("Close edit");
    fireEvent.click(closeEditButton);
    expect(screen.queryByTestId("layer-source")).not.toBeInTheDocument();
  });

  test("handles primary checkbox change on source", () => {
    render(<LayerSettings />);
    // There is one primary checkbox (its title is "Primary").
    const primaryCheckbox = screen.getAllByTitle("Primary")[0] as HTMLInputElement;
    expect(primaryCheckbox.checked).toBe(false);
    // Toggle the primary checkbox.
    fireEvent.click(primaryCheckbox);
    expect(mockHandleChange).toHaveBeenCalled();

    const callArg = mockHandleChange.mock.calls[0][0];
    const updatedSource = callArg.Layers.sources[0];
    expect(updatedSource.primary).toBe(true);
  });

  test("removes a source when remove button is clicked", () => {
    render(<LayerSettings />);
    // Confirm one source is rendered.
    expect(screen.getAllByTestId("source-item").length).toBe(1);

    // The removal button is identified by title "Remove source".
    const removeButton = screen.getByTitle("Remove source");
    fireEvent.click(removeButton);

    expect(mockHandleChange).toHaveBeenCalled();
    const callArg = mockHandleChange.mock.calls[0][0];
    // After removal, the sources array should be empty.
    expect(callArg.Layers.sources.length).toBe(0);
  });

  test("adds a new source and allows saving the new source", () => {
    const { rerender } = render(<LayerSettings />);

    // Click the "Add Source" button.
    const addSourceButton = screen.getByRole("button", { name: /Add Source/i });
    fireEvent.click(addSourceButton);

    // Ensure handleChange was called and a new source is included.
    expect(mockHandleChange).toHaveBeenCalled();
    let callArg = mockHandleChange.mock.calls[0][0];
    expect(callArg.Layers.sources.length).toBe(2);

    // Update our store state and re-render the component.
    mockSettings = callArg;
    rerender(<LayerSettings />);

    // Now the editing component should be visible.
    expect(screen.getByTestId("layer-source")).toBeInTheDocument();

    // Simulate saving the new source.
    const saveButton = screen.getByTestId("save-button");
    fireEvent.click(saveButton);
    expect(mockHandleChange).toHaveBeenCalledTimes(2);
    callArg = mockHandleChange.mock.calls[1][0];
    expect(callArg.Layers.sources[1].layerUrl).toBe("updated");
  });
});

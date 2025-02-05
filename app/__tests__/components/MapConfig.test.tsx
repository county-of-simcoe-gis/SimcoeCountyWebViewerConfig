import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import MapConfig from "@/components/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
// @ts-expect-error Store type is not directly exported
import type { Store as SettingsStore } from "@/stores/settingsStore";

// --- Mock the settings store ---
const mockSaveVersion = jest.fn();
const mockHasChanges = jest.fn().mockReturnValue(false);
const mockValidateMapName = jest.fn().mockResolvedValue({ isValid: true });

const initialConfig = {
  id: "1",
  map_name: "test-map",
  is_secured: true,
  allowed_roles: "admin",
  editor_roles: "editor",
  changed_date: new Date("2023-01-01"),
  changed_by: "tester",
  is_default: false,
  is_archived: false,
};

let customStore: SettingsStore;

jest.mock("@/components/DebugView", () => {
  const DebugView = () => <div data-testid="debug-view">Debug View</div>;
  DebugView.displayName = "DebugView";
  return DebugView;
});

jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: jest.fn(),
}));

describe("MapConfig Component", () => {
  beforeEach(() => {
    window.open = jest.fn();

    customStore = {
      mapConfig: initialConfig, // valid mapConfig ensures the component isn't in loading state
      setMapConfig: jest.fn(),
      selectedVersion: { id: "v1", version: "Version 1", active: false },
      saveVersion: jest.fn(),
      deleteMap: jest.fn(),
      publishVersion: jest.fn(),
      // By default, no unsaved changes:
      hasChanges: jest.fn().mockReturnValue(false),
      validateMapName: jest.fn().mockResolvedValue({ isValid: true }),
      // Required stub properties:
      searchCategories: [],
      defaultTemplate: null,
      versions: [],
      settings: null,
      unalteredVersion: null,
      setSearchCategories: jest.fn(),
      setDefaultTemplate: jest.fn(),
      setVersions: jest.fn(),
      setSelectedVersion: jest.fn(),
      setSettings: jest.fn(),
      setUnalteredVersion: jest.fn(),
      fetchSearchCategories: jest.fn(),
      fetchDefaultTemplate: jest.fn(),
      fetchMapConfig: jest.fn(),
      fetchVersions: jest.fn(),
      refreshVersions: jest.fn(),
      selectVersion: jest.fn(),
      updateVersion: jest.fn(),
      JSONToObject: jest.fn(),
      ObjectToJSON: jest.fn(),
      handleChange: jest.fn(),
      updateSelectedVersion: jest.fn(),
    };

    const mockUseSettingsStore = useSettingsStore as unknown as jest.Mock;
    mockUseSettingsStore.mockImplementation((selector?: (store: SettingsStore) => unknown) => {
      return selector ? selector(customStore) : customStore;
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Optional: Restore window.open if needed
    jest.restoreAllMocks();
  });

  it("renders loading state when mapConfig is not set", () => {
    const mockUseSettingsStore = useSettingsStore as unknown as jest.Mock;
    mockUseSettingsStore.mockImplementation((selector?: (store: SettingsStore) => unknown) => {
      const storeWithNullConfig = {
        ...customStore,
        mapConfig: null,
      };
      return selector ? selector(storeWithNullConfig) : storeWithNullConfig;
    });

    render(<MapConfig mapConfig={initialConfig} />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders map name input with initial value and secured lock icon", () => {
    render(<MapConfig mapConfig={initialConfig} />);
    const input = screen.getByPlaceholderText("Enter name") as HTMLInputElement;
    expect(input.value).toBe("test-map");

    // The FaLock icon renders with a title attribute "This map is secured"
    expect(screen.getByTitle("This map is secured")).toBeInTheDocument();
  });

  it("updates map name and triggers validation with error for invalid name", async () => {
    // Configure validateMapName to return an error when an invalid name is entered
    (customStore.validateMapName as jest.Mock).mockResolvedValueOnce({
      isValid: false,
      error: "Map name cannot contain spaces.",
    });

    render(<MapConfig mapConfig={initialConfig} />);

    const input = screen.getByPlaceholderText("Enter name");

    // Trigger the change event
    await act(async () => {
      fireEvent.change(input, { target: { value: "Invalid Name" } });
    });

    // Wait for validation to be called
    await waitFor(() => {
      expect(customStore.validateMapName).toHaveBeenCalledWith("invalid name");
    });

    // Check for error message
    expect(screen.getByText("Map name cannot contain spaces.")).toBeInTheDocument();
  });

  it("clears error when a valid map name is entered", async () => {
    // First, simulate an error; then return valid
    (customStore.validateMapName as jest.Mock)
      .mockResolvedValueOnce({
        isValid: false,
        error: "Map name cannot contain spaces.",
      })
      .mockResolvedValueOnce({
        isValid: true,
      });

    render(<MapConfig mapConfig={initialConfig} />);

    const input = screen.getByPlaceholderText("Enter name");
    fireEvent.change(input, { target: { value: "Invalid Name" } });

    await waitFor(() => {
      expect(customStore.validateMapName).toHaveBeenCalledWith("invalid name");
      expect(screen.getByText("Map name cannot contain spaces.")).toBeInTheDocument();
    });

    fireEvent.change(input, { target: { value: "valid-name" } });

    await waitFor(() => {
      expect(customStore.validateMapName).toHaveBeenCalledWith("valid-name");
      expect(screen.queryByText("Map name cannot contain spaces.")).toBeNull();
    });
  });

  it("calls saveVersion when Save Draft is clicked and no name error exists", async () => {
    // For Save Draft, hasChanges() must return true:
    (customStore.hasChanges as jest.Mock).mockReturnValue(true);
    render(<MapConfig mapConfig={initialConfig} />);
    const saveBtn = screen.getByRole("button", { name: "Save Draft" });
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(customStore.saveVersion).toHaveBeenCalled();
    });
  });

  it("does not call saveVersion when there is a name error", async () => {
    // Simulate validation failure.
    mockHasChanges.mockReturnValue(true);
    mockValidateMapName.mockResolvedValueOnce({ isValid: false, error: "Invalid name" });

    render(<MapConfig mapConfig={initialConfig} />);

    const saveBtn = screen.getByRole("button", { name: "Save Draft" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockSaveVersion).not.toHaveBeenCalled();
    });
  });

  it("calls deleteMap when Delete Map button is clicked", async () => {
    render(<MapConfig mapConfig={initialConfig} />);
    const deleteBtn = screen.getByRole("button", { name: "Delete Map" });
    fireEvent.click(deleteBtn);
    await waitFor(() => {
      expect(customStore.deleteMap).toHaveBeenCalled();
    });
  });

  it("calls publishVersion when Publish button is clicked", async () => {
    // For Publish, ensure hasChanges() returns false
    (customStore.hasChanges as jest.Mock).mockReturnValue(false);
    render(<MapConfig mapConfig={initialConfig} />);
    const publishBtn = screen.getByRole("button", { name: "Publish" });
    fireEvent.click(publishBtn);
    await waitFor(() => {
      expect(customStore.publishVersion).toHaveBeenCalledWith("v1");
    });
  });

  it("calls window.open with correct URL when Preview button is clicked", () => {
    // For Preview button, ensure it is enabled:
    (customStore.hasChanges as jest.Mock).mockReturnValue(false);
    render(<MapConfig mapConfig={initialConfig} />);
    const previewBtn = screen.getByRole("button", { name: "Preview" });
    fireEvent.click(previewBtn);

    const expectedUrl = `https://giswebdev.simcoe.ca/secure?MAP_ID=test-map&MAP_VERSION=v1`;
    expect(window.open).toHaveBeenCalledWith(expectedUrl, "_blank");
  });
});

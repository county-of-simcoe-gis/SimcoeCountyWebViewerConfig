import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import MapConfig from "@/components/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
// @ts-expect-error Store type is not directly exported
import type { Store as SettingsStore } from "@/stores/settingsStore";
import { useRouter } from "next/navigation";
import { useModalStore } from "@/stores/modalStore";
import axiosInstance from "@/lib/axiosInstance";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";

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

// Add mock for next/navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

// Add mock for axios instance
jest.mock("@/lib/axiosInstance", () => ({
  put: jest.fn(),
}));

// Update the modal store mock with more complete implementation
const mockModalStore = {
  showModal: jest.fn(),
  hideModal: jest.fn(),
  setChildren: jest.fn(),
  setIsOpen: jest.fn(),
  isOpen: false,
  children: null,
};

jest.mock("@/stores/modalStore", () => ({
  useModalStore: jest.fn().mockImplementation((selector) => {
    if (selector) {
      return selector(mockModalStore);
    }
    return mockModalStore;
  }),
}));

// Mock the schemas
jest.mock("@/schemas/generalSettingsSchema", () => ({
  generalSettingsSchema: {
    safeParse: jest.fn().mockImplementation(() => ({
      success: true,
      error: undefined,
    })),
  },
}));

jest.mock("@/schemas/searchSettingsSchema", () => ({
  searchSettingsSchema: {
    safeParse: jest.fn().mockImplementation(() => ({
      success: true,
      error: undefined,
    })),
  },
}));

describe("MapConfig Component", () => {
  beforeEach(() => {
    window.open = jest.fn();

    customStore = {
      mapConfig: initialConfig, // valid mapConfig ensures the component isn't in loading state
      setMapConfig: jest.fn(),
      selectedVersion: { id: "v1", version: "Version 1", active: false },
      saveVersion: jest.fn(),
      deleteMap: jest.fn().mockResolvedValue(true),
      publishVersion: jest.fn(),
      // By default, no unsaved changes:
      hasChanges: jest.fn().mockReturnValue(false),
      validateMapName: jest.fn().mockResolvedValue({ isValid: true }),
      // Required stub properties:
      searchCategories: [],
      defaultTemplate: null,
      versions: [],
      settings: {
        General: { title: "Test Title" },
        Search: { municipality: "Test Municipality" },
      },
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

    // Reset axios mock
    (axiosInstance.put as jest.Mock).mockReset();

    // Reset modal store mocks
    mockModalStore.setChildren.mockClear();
    mockModalStore.setIsOpen.mockClear();
    mockModalStore.showModal.mockClear();
    mockModalStore.hideModal.mockClear();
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

  it("calls saveVersion when Save Draft is clicked with valid settings", async () => {
    (customStore.hasChanges as jest.Mock).mockReturnValue(true);
    render(<MapConfig mapConfig={initialConfig} />);

    const saveBtn = screen.getByRole("button", { name: "Save Draft" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(customStore.saveVersion).toHaveBeenCalled();
    });
  });

  it("shows validation errors when Save Draft is clicked with invalid settings", async () => {
    // Mock schema validation to fail
    (generalSettingsSchema.safeParse as jest.Mock).mockReturnValue({
      success: false,
      error: { issues: [{ path: ["title"], message: "Title is required" }] },
    });

    (searchSettingsSchema.safeParse as jest.Mock).mockReturnValue({
      success: false,
      error: { issues: [{ path: ["municipality"], message: "Municipality is required" }] },
    });

    (customStore.hasChanges as jest.Mock).mockReturnValue(true);
    render(<MapConfig mapConfig={initialConfig} />);

    const saveBtn = screen.getByRole("button", { name: "Save Draft" });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      // Verify modal interactions
      expect(mockModalStore.setChildren).toHaveBeenCalled();
      expect(mockModalStore.setIsOpen).toHaveBeenCalledWith(true);

      // Verify error content
      const modalContent = mockModalStore.setChildren.mock.calls[0][0];
      const modalChildren = modalContent.props.children;

      // Check the header
      expect(modalChildren[0]).toEqual(
        expect.objectContaining({
          props: expect.objectContaining({
            children: "Validation Errors",
            className: "font-bold text-lg",
          }),
        })
      );

      // Check the content div
      const contentDiv = modalChildren[1];
      expect(contentDiv.props.children[0]).toEqual(
        expect.objectContaining({
          props: expect.objectContaining({
            children: "Please fix the following errors before saving:",
          }),
        })
      );

      // Check the error list
      const errorList = contentDiv.props.children[1];
      expect(errorList.props.children).toEqual([
        expect.objectContaining({
          props: expect.objectContaining({
            children: "General > title: Title is required",
            className: "text-error",
          }),
        }),
        expect.objectContaining({
          props: expect.objectContaining({
            children: "Search > municipality: Municipality is required",
            className: "text-error",
          }),
        }),
      ]);

      // Verify saveVersion was not called
      expect(customStore.saveVersion).not.toHaveBeenCalled();
    });
  });

  it("calls deleteMap and redirects on successful deletion", async () => {
    const mockRouter = { push: jest.fn() };
    (useRouter as jest.Mock).mockReturnValue(mockRouter);

    render(<MapConfig mapConfig={initialConfig} />);
    const deleteBtn = screen.getByRole("button", { name: "Delete Map" });

    await act(async () => {
      fireEvent.click(deleteBtn);
    });

    await waitFor(() => {
      expect(customStore.deleteMap).toHaveBeenCalled();
      expect(mockRouter.push).toHaveBeenCalledWith("/");
    });
  });

  it("does not redirect if delete operation fails", async () => {
    const mockRouter = { push: jest.fn() };
    (useRouter as jest.Mock).mockReturnValue(mockRouter);

    // Mock deleteMap to return false (failure)
    (customStore.deleteMap as jest.Mock).mockResolvedValueOnce(false);

    render(<MapConfig mapConfig={initialConfig} />);
    const deleteBtn = screen.getByRole("button", { name: "Delete Map" });

    await act(async () => {
      fireEvent.click(deleteBtn);
    });

    await waitFor(() => {
      expect(customStore.deleteMap).toHaveBeenCalled();
      expect(mockRouter.push).not.toHaveBeenCalled();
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

  describe("Map Name Renaming", () => {
    it("starts in read-only mode with rename button visible", () => {
      render(<MapConfig mapConfig={initialConfig} />);
      const input = screen.getByPlaceholderText("Enter name") as HTMLInputElement;
      const renameButton = screen.getByTitle("Rename map");

      expect(input.readOnly).toBe(true);
      expect(renameButton).toBeInTheDocument();
    });

    it("enters edit mode when rename button is clicked", () => {
      render(<MapConfig mapConfig={initialConfig} />);
      const renameButton = screen.getByTitle("Rename map");

      fireEvent.click(renameButton);

      const input = screen.getByPlaceholderText("Enter name") as HTMLInputElement;
      expect(input.readOnly).toBe(false);
      expect(screen.getByTitle("Save map name")).toBeInTheDocument();
      expect(screen.getByTitle("Cancel rename")).toBeInTheDocument();
    });

    it("shows warning modal when save is clicked", async () => {
      const mockSetChildren = jest.fn();
      const mockSetIsOpen = jest.fn();
      (useModalStore as unknown as jest.Mock).mockImplementation(() => ({
        setChildren: mockSetChildren,
        setIsOpen: mockSetIsOpen,
      }));

      render(<MapConfig mapConfig={initialConfig} />);

      // Enter rename mode
      fireEvent.click(screen.getByTitle("Rename map"));

      // Change the name
      const input = screen.getByPlaceholderText("Enter name");
      fireEvent.change(input, { target: { value: "new-map-name" } });

      // Click save
      fireEvent.click(screen.getByTitle("Save map name"));

      await waitFor(() => {
        expect(mockSetChildren).toHaveBeenCalled();
        expect(mockSetIsOpen).toHaveBeenCalledWith(true);
      });

      // Get the modal content
      const modalContentCall = mockSetChildren.mock.calls[0][0];

      // Find the paragraph element containing the map names and URL
      const paragraphContent = modalContentCall.props.children.find((child: React.ReactElement) => child.type === "p");

      // Verify the content includes both map names and URL
      expect(paragraphContent.props.children).toEqual(
        expect.arrayContaining([
          "You are about to change the map name from:",
          expect.objectContaining({
            props: {
              children: "test-map",
              className: expect.stringContaining("text-warning"),
            },
          }),
          "to:",
          expect.objectContaining({
            props: {
              children: "new-map-name",
              className: expect.stringContaining("text-success"),
            },
          }),
          expect.objectContaining({
            props: {
              children: expect.stringContaining("giswebdev.simcoe.ca/secure"),
              className: expect.stringContaining("break-all"),
            },
          }),
        ])
      );
    });

    it("reverts name when cancel is clicked", () => {
      render(<MapConfig mapConfig={initialConfig} />);

      // Enter rename mode
      fireEvent.click(screen.getByTitle("Rename map"));

      // Change the name
      const input = screen.getByPlaceholderText("Enter name");
      fireEvent.change(input, { target: { value: "new-map-name" } });

      // Click cancel
      fireEvent.click(screen.getByTitle("Cancel rename"));

      // Verify name reverted
      expect((screen.getByPlaceholderText("Enter name") as HTMLInputElement).value).toBe("test-map");
    });

    it("updates map name when save is confirmed", async () => {
      (axiosInstance.put as jest.Mock).mockResolvedValueOnce({ status: 200, data: { ...initialConfig, map_name: "new-map-name" } });

      // Mock the modal store to capture the save confirmation function
      let savedModalContent: React.ReactNode;
      const mockSetIsOpen = jest.fn();
      (useModalStore as unknown as jest.Mock).mockImplementation(() => ({
        setIsOpen: mockSetIsOpen,
        setChildren: (content: React.ReactNode) => {
          savedModalContent = content;
        },
      }));

      render(<MapConfig mapConfig={initialConfig} />);

      // Enter rename mode
      fireEvent.click(screen.getByTitle("Rename map"));

      // Change the name
      const input = screen.getByPlaceholderText("Enter name");
      fireEvent.change(input, { target: { value: "new-map-name" } });

      // Click initial save to show modal
      fireEvent.click(screen.getByTitle("Save map name"));

      // Find and click the Save Changes button in the modal content
      const modalContent = savedModalContent as React.ReactElement;
      const saveButton = modalContent.props.children
        .find((child: React.ReactElement) => child?.props?.className === "modal-action")
        .props.children.find((button: React.ReactElement) => button.props.children === "Save Changes");

      await act(async () => {
        saveButton.props.onClick();
      });

      await waitFor(() => {
        expect(axiosInstance.put).toHaveBeenCalledWith("/map/1", expect.objectContaining({ map_name: "new-map-name" }));
      });
    });

    it("handles save error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      (axiosInstance.put as jest.Mock).mockRejectedValueOnce(new Error("Update failed"));

      // Mock the modal store to capture the save confirmation function
      let savedModalContent: React.ReactNode;
      const mockSetIsOpen = jest.fn();
      (useModalStore as unknown as jest.Mock).mockImplementation(() => ({
        setIsOpen: mockSetIsOpen,
        setChildren: (content: React.ReactNode) => {
          savedModalContent = content;
        },
      }));

      render(<MapConfig mapConfig={initialConfig} />);

      // Enter rename mode and trigger initial save
      fireEvent.click(screen.getByTitle("Rename map"));
      fireEvent.change(screen.getByPlaceholderText("Enter name"), { target: { value: "new-map-name" } });
      fireEvent.click(screen.getByTitle("Save map name"));

      // Find and click the Save Changes button in the modal content
      const modalContent = savedModalContent as React.ReactElement;
      const saveButton = modalContent.props.children
        .find((child: React.ReactElement) => child?.props?.className === "modal-action")
        .props.children.find((button: React.ReactElement) => button.props.children === "Save Changes");

      await act(async () => {
        saveButton.props.onClick();
      });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith("Error updating map name:", expect.any(Error));
      });

      consoleErrorSpy.mockRestore();
    });
  });
});

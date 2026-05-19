import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdvancedSettingsModal from "@/components/AdvancedSettingsModal";
import { useSettingsStore } from "@/stores/settingsStore";
// @ts-expect-error Store type is not directly exported
import type { Store as SettingsStore } from "@/stores/settingsStore";
import { useRouter } from "next/navigation";
import axiosInstance from "@/lib/axiosInstance";
import { useSession } from "next-auth/react";

const initialConfig = {
  id: "1",
  map_name: "test-map",
  is_secured: true,
  is_advertised: true,
  allowed_roles: "admin",
  editor_roles: "editor",
  changed_date: new Date("2023-01-01"),
  changed_by: "tester",
  is_default: false,
  is_archived: false,
  description: "This is a test map",
};

let customStore: SettingsStore;

// Mock RoleSelector component
jest.mock("@/components/RoleSelector", () => {
  return function MockRoleSelector({ 
    roles, 
    onRolesChange, 
    label 
  }: { 
    roles: string; 
    onRolesChange: (roles: string) => void; 
    label: string; 
  }) {
    return (
      <div data-testid={`role-selector-${label.toLowerCase().replace(/\s+/g, "-")}`}>
        <div data-testid={`role-selector-value-${label.toLowerCase().replace(/\s+/g, "-")}`}>
          {roles}
        </div>
        <button
          data-testid={`add-role-${label.toLowerCase().replace(/\s+/g, "-")}`}
          onClick={() => onRolesChange(roles ? `${roles},new-role` : "new-role")}
        >
          Add Role
        </button>
      </div>
    );
  };
});

// Mock Tooltip component
jest.mock("@/components/Tooltip", () => {
  return function MockTooltip({ text }: { text: string }) {
    return <span data-testid="tooltip" title={text}>?</span>;
  };
});

jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

jest.mock("@/lib/axiosInstance", () => ({
  put: jest.fn(),
  get: jest.fn(),
}));

jest.mock("next-auth/react", () => ({
  useSession: jest.fn().mockReturnValue({
    data: {
      user: {
        roles: ["admin"],
      },
    },
  }),
}));

describe("AdvancedSettingsModal Component", () => {
  const mockOnClose = jest.fn();
  const mockOnSave = jest.fn();

  beforeEach(() => {
    // Mock window.confirm
    window.confirm = jest.fn().mockReturnValue(true);

    // Mock axios get for roles endpoint
    (axiosInstance.get as jest.Mock).mockResolvedValue({
      status: 200,
      data: {
        locations: ["admin", "editor", "viewer"],
      },
    });

    customStore = {
      validateMapName: jest.fn().mockResolvedValue({ isValid: true }),
      deleteMap: jest.fn().mockResolvedValue(true),
      // Required stub properties:
      mapConfig: initialConfig,
      setMapConfig: jest.fn(),
      selectedVersion: { id: "v1", version: "Version 1", active: false },
      saveVersion: jest.fn(),
      publishVersion: jest.fn(),
      hasChanges: jest.fn().mockReturnValue(false),
      searchCategories: [],
      defaultTemplate: null,
      versions: [],
      settings: {},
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
    (axiosInstance.get as jest.Mock).mockReset();

    // Reset function mocks
    mockOnClose.mockClear();
    mockOnSave.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal with map configuration fields", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    expect(screen.getByDisplayValue("test-map")).toBeInTheDocument();
    expect(screen.getByDisplayValue("This is a test map")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /publicly accessible/i })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /advertise/i })).toBeInTheDocument();
  });

  it("updates map name and triggers validation", async () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "new-map-name" } });

    await waitFor(() => {
      expect(customStore.validateMapName).toHaveBeenCalledWith("new-map-name");
    });
  });

  it("shows validation error for invalid map name", async () => {
    (customStore.validateMapName as jest.Mock).mockResolvedValueOnce({
      isValid: false,
      error: "Map name already exists",
    });

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "existing-name" } });

    await waitFor(() => {
      expect(screen.getByText("Map name already exists")).toBeInTheDocument();
    });
  });

  it("toggles security setting", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const toggle = screen.getByRole("checkbox", { name: /publicly accessible/i });
    expect(toggle).not.toBeChecked(); // is_secured: true means not publicly accessible

    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
  });

  it("updates description", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const descriptionTextarea = screen.getByDisplayValue("This is a test map");
    fireEvent.change(descriptionTextarea, { target: { value: "Updated description" } });

    expect(descriptionTextarea).toHaveValue("Updated description");
  });

  it("shows role selectors for admin users", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    expect(screen.getByTestId("role-selector-audience")).toBeInTheDocument();
    expect(screen.getByTestId("role-selector-editors")).toBeInTheDocument();
  });

  it("hides role selectors for non-admin users", () => {
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["viewer"],
        },
      },
    });

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    expect(screen.queryByTestId("role-selector-audience")).not.toBeInTheDocument();
    expect(screen.queryByTestId("role-selector-editors")).not.toBeInTheDocument();
  });

  it("saves changes when Save Changes button is clicked", async () => {
    (axiosInstance.put as jest.Mock).mockResolvedValue({ status: 200 });

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    // Make a change
    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "updated-name" } });

    // Save changes
    const saveButton = screen.getByText("Save Changes");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(axiosInstance.put).toHaveBeenCalledWith(
        "/map/1",
        expect.objectContaining({
          map_name: "updated-name",
        })
      );
      expect(mockOnSave).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it("shows confirmation dialog when map name changes", async () => {
    (axiosInstance.put as jest.Mock).mockResolvedValue({ status: 200 });

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    // Change map name
    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "new-name" } });

    // Save changes
    const saveButton = screen.getByText("Save Changes");
    fireEvent.click(saveButton);

    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining("You are about to change the map name")
    );
  });

  it("cancels save when confirmation is rejected", async () => {
    (window.confirm as jest.Mock).mockReturnValue(false);

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    // Change map name
    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "new-name" } });

    // Save changes
    const saveButton = screen.getByText("Save Changes");
    fireEvent.click(saveButton);

    expect(window.confirm).toHaveBeenCalled();
    expect(axiosInstance.put).not.toHaveBeenCalled();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("closes modal when Cancel button is clicked", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("shows confirmation when canceling with unsaved changes", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    // Make a change
    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "changed-name" } });

    // Try to cancel
    const cancelButton = screen.getByText("Cancel");
    fireEvent.click(cancelButton);

    expect(window.confirm).toHaveBeenCalledWith(
      "You have unsaved changes. Are you sure you want to cancel?"
    );
  });

  it("deletes map when Delete Map button is clicked", async () => {
    const mockRouter = { push: jest.fn() };
    (useRouter as jest.Mock).mockReturnValue(mockRouter);

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const deleteButton = screen.getByText("Delete Map");
    fireEvent.click(deleteButton);

    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining('Are you sure you want to delete "test-map"?')
    );

    await waitFor(() => {
      expect(customStore.deleteMap).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
      expect(mockRouter.push).toHaveBeenCalledWith("/");
    });
  });

  it("handles delete failure gracefully", async () => {
    (customStore.deleteMap as jest.Mock).mockResolvedValue(false);
    window.alert = jest.fn();

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const deleteButton = screen.getByText("Delete Map");
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        "Failed to delete the map. Please try again."
      );
    });
  });

  it("disables Save Changes button when there are validation errors", async () => {
    (customStore.validateMapName as jest.Mock).mockResolvedValueOnce({
      isValid: false,
      error: "Invalid name",
    });

    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const nameInput = screen.getByDisplayValue("test-map");
    fireEvent.change(nameInput, { target: { value: "invalid-name" } });

    await waitFor(() => {
      const saveButton = screen.getByText("Save Changes");
      expect(saveButton).toBeDisabled();
    });
  });

  it("disables Save Changes button when there are no changes", () => {
    render(
      <AdvancedSettingsModal
        mapConfig={initialConfig}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    const saveButton = screen.getByText("Save Changes");
    expect(saveButton).toBeDisabled();
  });
}); 
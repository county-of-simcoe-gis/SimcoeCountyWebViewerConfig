import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import MapConfig from "@/components/MapConfig";
import { useSettingsStore } from "@/stores/settingsStore";
// @ts-expect-error Store type is not directly exported
import type { Store as SettingsStore } from "@/stores/settingsStore";
import axiosInstance from "@/lib/axiosInstance";
import { generalSettingsSchema } from "@/schemas/generalSettingsSchema";
import { searchSettingsSchema } from "@/schemas/searchSettingsSchema";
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

jest.mock("@/components/DebugView", () => {
  const DebugView = () => <div data-testid="debug-view">Debug View</div>;
  DebugView.displayName = "DebugView";
  return DebugView;
});

// Mock AdvancedSettingsModal
jest.mock("@/components/AdvancedSettingsModal", () => {
  return function MockAdvancedSettingsModal({ mapConfig, onClose, onSave }: { mapConfig: typeof initialConfig; onClose: () => void; onSave: (config: typeof initialConfig) => void }) {
    return (
      <div data-testid="advanced-settings-modal">
        <h2>Access Control Settings</h2>
        <input
          data-testid="modal-map-name-input"
          defaultValue={mapConfig.map_name}
          onChange={(e) => {
            // Simulate saving changes
            onSave({ ...mapConfig, map_name: e.target.value });
          }}
        />
        <button data-testid="modal-close-button" onClick={onClose}>
          Close
        </button>
        <button data-testid="modal-save-button" onClick={() => onSave({ ...mapConfig, map_name: "updated-name" })}>
          Save Changes
        </button>
      </div>
    );
  };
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
  get: jest.fn(),
}));

// Mock the next-auth session
jest.mock("next-auth/react", () => ({
  useSession: jest.fn().mockReturnValue({
    data: {
      user: {
        roles: ["admin"],
      },
    },
  }),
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

    // Mock environment variables
    process.env.NEXT_PUBLIC_MAP_URL_SECURE = "https://giswebdev.simcoe.ca/secure";
    process.env.NEXT_PUBLIC_MAP_URL_UNSECURE = "https://giswebdev.simcoe.ca";

    // Mock axios get for roles endpoint
    (axiosInstance.get as jest.Mock).mockResolvedValue({
      status: 200,
      data: {
        locations: ["admin", "editor", "viewer"],
      },
    });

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
    // Clean up environment variables
    delete process.env.NEXT_PUBLIC_MAP_URL_SECURE;
    delete process.env.NEXT_PUBLIC_MAP_URL_UNSECURE;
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

  it("renders map name and secured lock icon", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    // Check map name is displayed
    expect(screen.getByText("test-map")).toBeInTheDocument();

    // The FaLock icon renders with a title attribute
    expect(screen.getByTitle("This map requires user authentication")).toBeInTheDocument();
  });

  it("renders Access Control button", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    const accessControlBtn = screen.getByRole("button", { name: /Access Control/i });
    expect(accessControlBtn).toBeInTheDocument();
  });

  it("opens Advanced Settings Modal when Access Control button is clicked", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    const accessControlBtn = screen.getByRole("button", { name: /Access Control/i });
    fireEvent.click(accessControlBtn);

    expect(screen.getByTestId("advanced-settings-modal")).toBeInTheDocument();
  });

  it("closes Advanced Settings Modal when close is clicked", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    // Open modal
    const accessControlBtn = screen.getByRole("button", { name: /Access Control/i });
    fireEvent.click(accessControlBtn);

    expect(screen.getByTestId("advanced-settings-modal")).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByTestId("modal-close-button");
    fireEvent.click(closeBtn);

    expect(screen.queryByTestId("advanced-settings-modal")).not.toBeInTheDocument();
  });

  it("updates map config when Advanced Settings Modal saves changes", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    // Open modal
    const accessControlBtn = screen.getByRole("button", { name: /Access Control/i });
    fireEvent.click(accessControlBtn);

    // Save changes in modal
    const saveBtn = screen.getByTestId("modal-save-button");
    fireEvent.click(saveBtn);

    expect(customStore.setMapConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        map_name: "updated-name",
      })
    );
  });

  it("displays read-only map information", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    // Check Access Level section
    expect(screen.getByText("Access Level")).toBeInTheDocument();
    expect(screen.getByText("Authentication Required")).toBeInTheDocument();

    // Check Description section
    expect(screen.getByText("Description")).toBeInTheDocument();
    expect(screen.getByText("This is a test map")).toBeInTheDocument();

    // Check Audience section
    expect(screen.getByText("Audience")).toBeInTheDocument();
  });

  it("shows public badge when map is not secured", () => {
    const publicConfig = { ...initialConfig, is_secured: false };
    customStore.mapConfig = publicConfig;

    render(<MapConfig mapConfig={publicConfig} />);

    expect(screen.getByText("Public Access")).toBeInTheDocument();
    expect(screen.getByText("Public")).toBeInTheDocument();
  });

  it("shows role badges when map is secured", () => {
    render(<MapConfig mapConfig={initialConfig} />);

    expect(screen.getByText("Authentication Required")).toBeInTheDocument();
    expect(screen.getByText("admin")).toBeInTheDocument();
  });

  it("hides role information for non-admin users", () => {
    // Mock session without admin role
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["viewer"],
        },
      },
    });

    render(<MapConfig mapConfig={initialConfig} />);

    // Should not show editor roles section for non-admin
    expect(screen.queryByText("Editors")).not.toBeInTheDocument();
  });

  it("shows role information for admin users", () => {
    // Mock session with admin role (default in beforeEach)
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["admin"],
        },
      },
    });

    render(<MapConfig mapConfig={initialConfig} />);

    // Should show editor roles section for admin
    expect(screen.getByText("Editors")).toBeInTheDocument();
    expect(screen.getByText("editor")).toBeInTheDocument();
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

      // Verify saveVersion was not called
      expect(customStore.saveVersion).not.toHaveBeenCalled();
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

  it("shows debug view only for admin users", () => {
    // Mock session with admin role
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["admin"],
        },
      },
    });

    render(<MapConfig mapConfig={initialConfig} />);
    expect(screen.getByTestId("debug-view")).toBeInTheDocument();
  });

  it("hides debug view for non-admin users", () => {
    // Mock session without admin role
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["viewer"],
        },
      },
    });

    render(<MapConfig mapConfig={initialConfig} />);
    expect(screen.queryByTestId("debug-view")).not.toBeInTheDocument();
  });
});

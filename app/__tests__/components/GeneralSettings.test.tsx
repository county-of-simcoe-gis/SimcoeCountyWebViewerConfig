import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import GeneralSettings from "@/components/GeneralSettings";
import { SessionProvider } from "next-auth/react";
import { tbl_municipality_lookup } from "@prisma/client";

// Mock municipalities data
const mockMunicipalities = [{ name: "Test Municipality" }, { name: "Another Municipality" }] as tbl_municipality_lookup[];

// Mock the stores
const mockUpdateSettings = jest.fn();
const mockShowModal = jest.fn();
const mockHideModal = jest.fn();
const mockFetchMunicipalities = jest.fn();
const mockSetChildren = jest.fn();
const mockSetIsOpen = jest.fn();

jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: () => ({
    settings: {
      General: {
        title: "Test Title",
        municipality: "",
        headerLogoImageName: "test-logo.png",
        viewerMode: "basic",
        maxZoom: 18,
        helpUrl: "https://example.com",
        feedback_contact: "",
        feedbackUrl: "https://example.com",
        whatsNewUrl: "https://example.com",
        termsUrl: "https://example.com",
        showHelpButtonInsteadOfFeedback: false,
        showWhatsNewPopupOnStartup: false,
        showTermsOnStartup: false,
        showFeedbackMessageOnStartup: false,
        leftClickIdentify: false,
        allowIdentityExport: false,
        showFloatingMenuHeader: true,
        controls: {
          rotate: false,
          fullScreen: true,
          zoomInOut: true,
          currentLocation: true,
          zoomExtent: true,
          scale: true,
          scaleLine: true,
          basemap: true,
          gitHubButton: true,
          scaleSelector: false,
        },
      },
    },
    handleChange: (field: string, value: string | number | boolean | Record<string, unknown>) => mockUpdateSettings(field, value),
  }),
}));

jest.mock("@/stores/modalStore", () => ({
  useModalStore: () => ({
    showModal: mockShowModal,
    hideModal: mockHideModal,
    setChildren: mockSetChildren,
    setIsOpen: mockSetIsOpen,
  }),
}));

jest.mock("@/stores/globalStore", () => ({
  useGlobalStore: () => ({
    municipalities: mockMunicipalities,
    fetchMunicipalities: mockFetchMunicipalities,
  }),
}));

// Add mock session
const mockSession = {
  user: {
    locations: ["Test Municipality"],
  },
};

jest.mock("next-auth/react", () => ({
  useSession: () => ({ data: mockSession }),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const renderGeneralSettings = () => {
  return render(
    <SessionProvider session={null}>
      <GeneralSettings />
    </SessionProvider>
  );
};

describe("GeneralSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Basic Information Section", () => {
    it("renders with initial values", () => {
      renderGeneralSettings();
      expect(screen.getByDisplayValue("Test Title")).toBeInTheDocument();
      expect(screen.getByDisplayValue("test-logo.png")).toBeInTheDocument();
    });

    it("updates title and validates", async () => {
      renderGeneralSettings();
      const titleInput = screen.getByPlaceholderText("Enter title");

      // Test empty title (invalid)
      fireEvent.change(titleInput, { target: { value: "" } });
      await waitFor(() => {
        expect(screen.getByText("Title is required")).toBeInTheDocument();
      });

      // Test valid title
      fireEvent.change(titleInput, { target: { value: "New Title" } });
      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalled();
      });
    });

    it("updates viewer mode", async () => {
      renderGeneralSettings();
      const viewerModeSelect = screen.getByLabelText(/viewer mode/i);
      fireEvent.change(viewerModeSelect, { target: { value: "advanced" } });
      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalled();
      });
    });
  });

  describe("Map Settings Section", () => {
    it("opens map modal when clicking set location button", () => {
      renderGeneralSettings();
      fireEvent.click(screen.getByTitle("Set Default Map Location"));
      expect(mockSetChildren).toHaveBeenCalled();
      expect(mockSetIsOpen).toHaveBeenCalledWith(true);
    });

    it("updates max zoom", async () => {
      renderGeneralSettings();
      const maxZoomInput = screen.getByTitle("Max Zoom Level");
      fireEvent.change(maxZoomInput, { target: { value: "15" } });
      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalled();
      });
    });
  });

  describe("Controls Section", () => {
    const controlTests = [
      { label: "Rotate", key: "rotate" },
      { label: "Full Screen", key: "fullScreen" },
      { label: "Zoom In/Out", key: "zoomInOut" },
      { label: "Current Location", key: "currentLocation" },
      { label: "Zoom Extent", key: "zoomExtent" },
      { label: "Scale", key: "scale" },
      { label: "Scale Line", key: "scaleLine" },
      { label: "Basemap", key: "basemap" },
      { label: "GitHub Button", key: "gitHubButton" },
      { label: "Scale Selector", key: "scaleSelector" },
    ];

    controlTests.forEach(({ label }) => {
      it(`toggles ${label} control`, async () => {
        renderGeneralSettings();
        const checkbox = screen.getByLabelText(label);
        fireEvent.click(checkbox);
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });
      });
    });
  });

  describe("Click Behavior Section", () => {
    const behaviorTests = [
      { label: "Left Click Identify", key: "leftClickIdentify" },
      { label: "Allow Identity Export", key: "allowIdentityExport" },
      { label: "Show Floating Menu Header", key: "showFloatingMenuHeader" },
    ];

    behaviorTests.forEach(({ label }) => {
      it(`toggles ${label}`, async () => {
        renderGeneralSettings();
        const checkbox = screen.getByLabelText(label);
        fireEvent.click(checkbox);
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });
      });
    });
  });

  describe("Startup Settings Section", () => {
    const startupTests = [
      { label: "Show What's New Popup", key: "showWhatsNewPopupOnStartup" },
      { label: "Show Terms on Startup", key: "showTermsOnStartup" },
      { label: "Show Feedback Message on Startup", key: "showFeedbackMessageOnStartup" },
    ];

    startupTests.forEach(({ label }) => {
      it(`toggles ${label}`, async () => {
        renderGeneralSettings();
        const checkbox = screen.getByLabelText(label);
        fireEvent.click(checkbox);
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });
      });
    });
  });

  describe("URLs & External Links Section", () => {
    const urlTests = [
      { label: /help url/i, value: "https://help.example.com", key: "helpUrl" },
      { label: /feedback url/i, value: "https://feedback.example.com", key: "feedbackUrl" },
      { label: /what's new url/i, value: "https://whatsnew.example.com", key: "whatsNewUrl" },
      { label: /terms url/i, value: "https://terms.example.com", key: "termsUrl" },
    ];

    beforeEach(() => {
      jest.clearAllMocks();
    });

    urlTests.forEach(({ label, value }) => {
      it(`validates ${label}`, async () => {
        renderGeneralSettings();
        const input = screen.getByLabelText(label);

        // Test invalid URL
        fireEvent.change(input, { target: { value: "invalid-url" } });
        await waitFor(() => {
          const errorSpan = input.parentElement?.querySelector(".text-error.text-sm.mt-1");
          expect(errorSpan).toBeInTheDocument();
        });

        // Test valid URL - need to wait for validation to complete
        fireEvent.change(input, { target: { value } });
        await waitFor(
          () => {
            expect(mockUpdateSettings).toHaveBeenCalled();
          },
          { timeout: 1000 }
        );

        // Now check that error is gone
        const errorSpan = input.parentElement?.querySelector(".text-error.text-sm.mt-1");
        expect(errorSpan).not.toBeInTheDocument();

        // Test clearing URL
        fireEvent.change(input, { target: { value: "" } });
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });
      });
    });

    it("validates feedback contact email", async () => {
      renderGeneralSettings();
      const input = screen.getByLabelText(/feedback contact/i);

      // Test invalid email
      fireEvent.change(input, { target: { value: "invalid-email" } });
      await waitFor(() => {
        const errorSpan = input.parentElement?.querySelector(".text-error.text-sm.mt-1");
        expect(errorSpan).toBeInTheDocument();
      });

      // Test valid email
      fireEvent.change(input, { target: { value: "my.email@example.com" } });
      await waitFor(() => {
        const errorSpan = input.parentElement?.querySelector(".text-error.text-sm.mt-1");
        expect(errorSpan).not.toBeInTheDocument();
      });
      expect(mockUpdateSettings).toHaveBeenCalled();

      // Test clearing email
      fireEvent.change(input, { target: { value: "" } });
      await waitFor(() => {
        expect(mockUpdateSettings).toHaveBeenCalled();
      });
    });
  });

  it("fetches municipalities on mount and sets user location", () => {
    // Mock municipalities data
    const mockMunicipalities = [{ name: "Test Municipality" }, { name: "Another Municipality" }] as tbl_municipality_lookup[];

    // Mock the global store
    const mockGlobalStore = {
      municipalities: mockMunicipalities,
      fetchMunicipalities: mockFetchMunicipalities,
    };

    // Update the mock implementation
    jest.mock("@/stores/globalStore", () => ({
      useGlobalStore: () => mockGlobalStore,
    }));

    // Mock session data
    jest.mock("next-auth/react", () => ({
      useSession: () => ({
        data: {
          user: {
            locations: ["Test Municipality"],
          },
        },
        status: "authenticated",
      }),
      SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    }));

    renderGeneralSettings();
    expect(mockUpdateSettings).toHaveBeenCalledWith("municipality", "Test Municipality");
  });
});

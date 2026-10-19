import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import GeneralSettings from "@/components/GeneralSettings";
import { SessionProvider } from "next-auth/react";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();
const mockShowModal = jest.fn();
const mockHideModal = jest.fn();
const mockSetChildren = jest.fn();
const mockSetIsOpen = jest.fn();
let mockMaxZoom = 18;

jest.mock("@/stores/settingsStore", () => {
  const mockSettings = {
    General: {
      favicon: "favicon.ico",
      title: "Test Title",
      headerLogoImageName: "https://logo.example.com/image.png",
      splashLogoImageName: "",
      viewerMode: "basic",
      maxZoom: 18,
      defaultZoom: 10,
      centerCoords: [0, 0],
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
      allowIdentifyExport: false,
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
        showGrid: true,
        extentHistory: true,
      },
      rightClickMenuVisibility: {
        basic_mode: true,
        property_click: true,
        add_mymaps: true,
        save_map_extent: true,
        report_problem: true,
        identify: true,
        google_maps: true,
        more: true,
      },
    },
  } as unknown as SettingsType;

  return {
    useSettingsStore: () => ({
      settings: { ...mockSettings, General: { ...mockSettings.General, maxZoom: mockMaxZoom } },
      handleChange: mockUpdateSettings,
      isFieldChanged: () => false,
      revertField: jest.fn(),
      changedFields: new Set(),
    }),
  };
});

jest.mock("@/stores/modalStore", () => ({
  useModalStore: () => ({
    showModal: mockShowModal,
    hideModal: mockHideModal,
    setChildren: mockSetChildren,
    setIsOpen: mockSetIsOpen,
  }),
}));

jest.mock("next-auth/react", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const renderGeneralSettings = () => {
  return render(
    <SessionProvider session={null}>
      <GeneralSettings />
    </SessionProvider>,
  );
};

describe("GeneralSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMaxZoom = 18;
  });

  describe("Basic Information Section", () => {
    it("renders with initial values", () => {
      renderGeneralSettings();
      expect(screen.getByDisplayValue("Test Title")).toBeInTheDocument();
      expect(screen.getByDisplayValue("https://logo.example.com/image.png")).toBeInTheDocument();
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

    it("allows max zoom up to 28", () => {
      renderGeneralSettings();
      expect(screen.getByTitle("Max Zoom Level")).toHaveAttribute("max", "28");
    });

    it("shows imagery warning above zoom 20", () => {
      mockMaxZoom = 25;
      renderGeneralSettings();
      expect(screen.getByText(/not supported by our imagery services/i)).toBeInTheDocument();
    });

    it("hides imagery warning at zoom 20 or below", () => {
      mockMaxZoom = 20;
      renderGeneralSettings();
      expect(screen.queryByText(/not supported by our imagery services/i)).not.toBeInTheDocument();
    });
  });

  describe("Controls Section", () => {
    const controlTests = [
      { label: "Rotate", key: "rotate" },
      { label: "Full Screen", key: "fullScreen" },
      { label: "Zoom In/Out", key: "zoomInOut" },
      { label: "Current Location", key: "currentLocation" },
      { label: "Follow Location", key: "followLocation" },
      { label: "Zoom Extent", key: "zoomExtent" },
      { label: "Scale", key: "scale" },
      { label: "Scale Line", key: "scaleLine" },
      { label: "Basemap", key: "basemap" },
      { label: "GitHub Button", key: "gitHubButton" },
      { label: "Scale Selector", key: "scaleSelector" },
      { label: "Show Grid", key: "showGrid" },
      { label: "Extent History", key: "extentHistory" },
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
      { label: "Allow Identify Export", key: "allowIdentifyExport" },
      { label: "Show Right Click Menu Header", key: "showFloatingMenuHeader" },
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
      { label: "Help URL", value: "https://help.example.com", key: "helpUrl" },
      { label: "Feedback URL", value: "https://feedback.example.com", key: "feedbackUrl" },
      { label: "What's New URL", value: "https://whatsnew.example.com", key: "whatsNewUrl" },
      { label: "Terms URL", value: "https://terms.example.com", key: "termsUrl" },
      { label: "Header Logo Image URL", value: "https://logo1.example.com/image.png", key: "headerLogoImageName" },
      { label: "Splash Logo Image URL", value: "https://splash1.example.com/image.png", key: "splashLogoImageName" },
    ];

    urlTests.forEach(({ label, value }) => {
      it(`validates ${label}`, async () => {
        renderGeneralSettings();
        const input = screen.getByPlaceholderText(`Enter ${label.toLowerCase()}`);

        // Test invalid URL
        fireEvent.change(input, { target: { value: "invalid-url" } });
        await waitFor(() => {
          const errorSpan = input.parentElement?.parentElement?.querySelector(".text-error.text-sm.mt-1");
          expect(errorSpan).toBeInTheDocument();
        });

        // Test valid URL
        fireEvent.change(input, { target: { value } });
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });

        const errorSpan = input.parentElement?.parentElement?.querySelector(".text-error.text-sm.mt-1");
        expect(errorSpan).not.toBeInTheDocument();

        // Test clearing URL
        fireEvent.change(input, { target: { value: "" } });
        await waitFor(() => {
          expect(mockUpdateSettings).toHaveBeenCalled();
        });
      });
    });
  });
});

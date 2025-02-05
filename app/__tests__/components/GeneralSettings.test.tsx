import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import GeneralSettings from "@/components/GeneralSettings";
import { SessionProvider } from "next-auth/react";
import { SettingsType } from "@/interfaces/SettingsType";
import { GeneralSettingsType } from "@/interfaces/GeneralSettingsType";
import { LayerSettingsType } from "@/interfaces/LayerSettingsType";
import { SearchSettingsType } from "@/interfaces/SearchSettingsType";
import { ToolSettingsType } from "@/interfaces/ToolSettingsType";
import { MyMapSettingsType } from "@/interfaces/MyMapSettingsType";
import { ThemeSettingsType } from "@/interfaces/ThemeSettingsType";
import { ReportSettingsType } from "@/interfaces/ReportSettingsType";
import { BasemapSettingsType } from "@/interfaces/BasemapSettingsType";
import { SecuritySettingsType } from "@/interfaces/SecuritySettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();
const mockShowModal = jest.fn();
const mockHideModal = jest.fn();
const mockSetChildren = jest.fn();
const mockSetIsOpen = jest.fn();

jest.mock("@/stores/settingsStore", () => {
  let mockSettings: SettingsType = {
    General: {
      favicon: "favicon.ico",
      title: "Test Title",
      headerLogoImageName: "https://logo.example.com/image.png",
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
    } as GeneralSettingsType,
    Layers: {
      hideLayers: false,
    } as LayerSettingsType,
    Search: {
      municipality: "",
    } as SearchSettingsType,
    Tools: {
      hideTools: false,
    } as ToolSettingsType,
    MyMaps: {
      hideMyMaps: false,
      buffer: true,
      measure: true,
      symbolizer: true,
      zoomto: true,
      delete: true,
      geometry: true,
      export: true,
      export_kml: true,
      export_geojson: true,
      export_esrijson: true,
      print: true,
      report_problem: true,
      identify: true,
      mailingLabelUsePartnerData: false,
    } as unknown as MyMapSettingsType,
    Themes: {} as ThemeSettingsType,
    Reports: {} as ReportSettingsType,
    Basemaps: {} as BasemapSettingsType,
    Security: {} as SecuritySettingsType,
  };

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
      handleChange: (newSettings: Partial<SettingsType>) => {
        if (newSettings.General) {
          mockUpdateSettings(newSettings);
          mockSettings = {
            ...mockSettings,
            General: {
              ...mockSettings.General,
              ...newSettings.General,
            },
          };
        }
      },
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
      { label: "Help URL", value: "https://help.example.com", key: "helpUrl" },
      { label: "Feedback URL", value: "https://feedback.example.com", key: "feedbackUrl" },
      { label: "What's New URL", value: "https://whatsnew.example.com", key: "whatsNewUrl" },
      { label: "Terms URL", value: "https://terms.example.com", key: "termsUrl" },
      { label: "Header Logo Image URL", value: "https://logo1.example.com/image.png", key: "headerLogoImageName" },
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

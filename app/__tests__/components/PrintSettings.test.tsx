import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PrintSettings from "@/components/PrintSettings";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the settings store
const mockHandleChange = jest.fn();
jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: () => ({
    settings: {
      Tools: {
        sidebarToolComponents: [],
      },
    } as unknown as SettingsType,
    handleChange: mockHandleChange,
  }),
}));

const mockOnClose = jest.fn();

describe("PrintSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders with initial values", () => {
    render(
      <PrintSettings
        toolName="Print"
        toolComponent={{
          id: 1,
          componentName: "print",
          disable: false,
          config: {
            mapTitle: "Initial Title",
            printLogo: "https://example.com/logo.png",
            termsOfUse: "Initial Terms",
          },
        }}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByLabelText(/Map Title/i)).toHaveValue("Initial Title");
    expect(screen.getByLabelText(/Print Logo URL/i)).toHaveValue("https://example.com/logo.png");
    expect(screen.getByLabelText(/Terms of Use/i)).toHaveValue("Initial Terms");
  });

  it("updates map title and calls handleChange", async () => {
    render(
      <PrintSettings
        toolName="Print"
        toolComponent={{
          id: 1,
          componentName: "print",
          disable: false,
          config: {
            mapTitle: "",
            printLogo: "",
            termsOfUse: "",
          },
        }}
        onClose={mockOnClose}
      />
    );

    const titleInput = screen.getByLabelText(/Map Title/i);
    fireEvent.change(titleInput, { target: { value: "New Title" } });

    await waitFor(() => {
      expect(mockHandleChange).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            sidebarToolComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({ mapTitle: "New Title" }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("validates logo URL", async () => {
    render(
      <PrintSettings
        toolName="Print"
        toolComponent={{
          id: 1,
          componentName: "print",
          disable: false,
          config: {
            mapTitle: "",
            printLogo: "http://example.com/logo.png", // not https
            termsOfUse: "",
          },
        }}
        onClose={mockOnClose}
      />
    );

    const logoInput = screen.getByLabelText(/Print Logo URL/i);
    expect(screen.getByText("URL must use HTTPS")).toBeInTheDocument();

    fireEvent.change(logoInput, { target: { value: "https://example.com/badext.pdf" } });
    await waitFor(() => {
      expect(screen.getByText("URL must point to a valid image file (png, jpg, gif, bmp, tif)")).toBeInTheDocument();
    });
  });

  it("updates terms of use and calls handleChange", async () => {
    render(
      <PrintSettings
        toolName="Print"
        toolComponent={{
          id: 1,
          componentName: "print",
          disable: false,
          config: {
            mapTitle: "",
            printLogo: "",
            termsOfUse: "",
          },
        }}
        onClose={mockOnClose}
      />
    );

    const termsInput = screen.getByLabelText(/Terms of Use/i);
    fireEvent.change(termsInput, { target: { value: "New Terms" } });

    await waitFor(() => {
      expect(mockHandleChange).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            sidebarToolComponents: expect.arrayContaining([
              expect.objectContaining({
                config: expect.objectContaining({ termsOfUse: "New Terms" }),
              }),
            ]),
          }),
        })
      );
    });
  });

  it("calls onClose when Close button is clicked", () => {
    render(
      <PrintSettings
        toolName="Print"
        toolComponent={{
          id: 1,
          componentName: "print",
          disable: false,
          config: {},
        }}
        onClose={mockOnClose}
      />
    );

    const closeButton = screen.getByRole("button", { name: /Close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });
});

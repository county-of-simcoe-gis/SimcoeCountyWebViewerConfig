import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ReportsSettings from "../../components/ReportsSettings";
import { useSettingsStore } from "@/stores/settingsStore";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the settings store
jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: jest.fn(),
}));

const mockUseSettingsStore = useSettingsStore as jest.MockedFunction<typeof useSettingsStore>;

describe("ReportsSettings", () => {
  // Setup mock store values and functions
  const mockHandleChange = jest.fn();

  beforeEach(() => {
    // Reset mock function calls between tests
    mockHandleChange.mockClear();

    // Mock the store with default values
    mockUseSettingsStore.mockReturnValue({
      settings: {
        Reports: {
          hideReports: false,
        },
      } as SettingsType,
      handleChange: mockHandleChange,
    });
  });

  it("renders the Reports Settings component", () => {
    render(<ReportsSettings />);

    // Check if main elements are rendered
    expect(screen.getByText("Hide Reports")).toBeInTheDocument();
    expect(screen.getByRole("checkbox")).toBeInTheDocument();

    // Check if tooltip is present with correct text
    const tooltip = screen.getByTestId("tooltip");
    expect(tooltip).toHaveAttribute("data-tip", "This will hide the Reports Tab in the Sidebar");
  });

  it("displays the correct initial state when hideReports is false", () => {
    render(<ReportsSettings />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("displays the correct initial state when hideReports is true", () => {
    // Update mock store with hideReports set to true
    mockUseSettingsStore.mockReturnValue({
      settings: {
        Reports: {
          hideReports: true,
        },
      } as SettingsType,
      handleChange: mockHandleChange,
    });

    render(<ReportsSettings />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("calls handleChange with updated settings when toggle is clicked", () => {
    render(<ReportsSettings />);
    const checkbox = screen.getByRole("checkbox");

    // Click the checkbox
    fireEvent.click(checkbox);

    // Verify handleChange was called with the correct updated settings
    expect(mockHandleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        Reports: {
          hideReports: true,
        },
      })
    );
  });

  it("handles undefined Reports settings gracefully", () => {
    // Mock store with undefined Reports settings
    mockUseSettingsStore.mockReturnValue({
      settings: {} as SettingsType,
      handleChange: mockHandleChange,
    });

    render(<ReportsSettings />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("handles null settings gracefully", () => {
    // Mock store with null settings
    mockUseSettingsStore.mockReturnValue({
      settings: null,
      handleChange: mockHandleChange,
    });

    render(<ReportsSettings />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });
});

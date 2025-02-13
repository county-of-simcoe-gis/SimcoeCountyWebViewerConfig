import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import RevertButton from "@/components/RevertButton";

// Mock the settings store
const mockIsFieldChanged = jest.fn();
const mockRevertField = jest.fn();

jest.mock("@/stores/settingsStore", () => ({
  useSettingsStore: jest.fn(() => ({
    isFieldChanged: mockIsFieldChanged,
    revertField: mockRevertField,
  })),
}));

describe("RevertButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders when field is changed", () => {
    mockIsFieldChanged.mockReturnValue(true);
    render(<RevertButton field="General.websiteUrl" />);

    expect(screen.getByTitle("Revert to original value")).toBeInTheDocument();
  });

  test("does not render when field is unchanged", () => {
    mockIsFieldChanged.mockReturnValue(false);
    render(<RevertButton field="General.websiteUrl" />);

    expect(screen.queryByTitle("Revert to original value")).not.toBeInTheDocument();
  });

  test("calls revertField with correct parameters when clicked", () => {
    mockIsFieldChanged.mockReturnValue(true);
    render(<RevertButton field="General.websiteUrl" />);

    const button = screen.getByTitle("Revert to original value");
    fireEvent.click(button);

    expect(mockRevertField).toHaveBeenCalledWith("websiteUrl", "General");
  });
});

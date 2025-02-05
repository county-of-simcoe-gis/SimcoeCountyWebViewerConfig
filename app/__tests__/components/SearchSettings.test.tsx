import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { useSettingsStore } from "@/stores/settingsStore";
import SearchSettings from "@/components/SearchSettings";

// Mock the useSettingsStore hook
jest.mock("@/stores/settingsStore");

describe("SearchSettings Component", () => {
  const mockHandleChange = jest.fn();
  const mockSettings = {
    Search: {
      placeHolder: "Test Placeholder",
      hideTypes: false,
      defaultSearchType: { value: "All", label: "All" },
      municipality: "",
    },
    General: {},
    Layers: {},
    Tools: {},
    MyMaps: {},
    Themes: {},
    Reports: {},
    Basemaps: {},
    Security: {},
  };

  beforeEach(() => {
    (useSettingsStore as unknown as jest.Mock).mockReturnValue({
      settings: mockSettings,
      searchCategories: ["All", "Type1", "Type2"],
      handleChange: mockHandleChange,
    });
  });

  test("renders SearchSettings component", () => {
    render(<SearchSettings />);
    expect(screen.getByLabelText(/Placeholder Text/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Hide Types Filter/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Default Search Type/i)).toBeInTheDocument();
  });

  test("updates placeholder text on input change", () => {
    render(<SearchSettings />);
    const input = screen.getByLabelText(/Placeholder Text/i);
    fireEvent.change(input, { target: { value: "New Placeholder" } });
    expect(mockHandleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        Search: expect.objectContaining({
          placeHolder: "New Placeholder",
        }),
      })
    );
  });

  test("toggles hideTypes checkbox", () => {
    render(<SearchSettings />);
    const checkbox = screen.getByLabelText(/Hide Types Filter/i);
    fireEvent.click(checkbox);
    expect(mockHandleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        Search: expect.objectContaining({
          hideTypes: true,
        }),
      })
    );
  });

  test("changes default search type", () => {
    render(<SearchSettings />);
    const select = screen.getByLabelText(/Default Search Type/i);
    fireEvent.change(select, { target: { value: "Type1" } });
    expect(mockHandleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        Search: expect.objectContaining({
          defaultSearchType: expect.objectContaining({
            value: "Type1",
            label: "Type1",
          }),
        }),
      })
    );
  });
});

import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import ToolSettings from "@/components/ToolSettings";
import { SettingsType } from "@/interfaces/SettingsType";

// Mock the stores
const mockUpdateSettings = jest.fn();

jest.mock("@/stores/settingsStore", () => {
  const createMockSettings = () =>
    ({
      Tools: {
        hideTools: false,
        title: "Tools",
        default_tool: "",
        sidebarToolComponents: [],
      },
    } as unknown as SettingsType);

  let mockSettings = createMockSettings();

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
      handleChange: (newSettings: SettingsType) => {
        mockUpdateSettings(newSettings);
        // Properly merge the settings
        mockSettings = {
          ...mockSettings,
          ...newSettings,
          Tools: {
            ...mockSettings.Tools,
            ...newSettings.Tools,
          },
        };
      },
      // Add mock implementations for RevertButton requirements
      isFieldChanged: () => false,
      revertField: jest.fn(),
      changedFields: new Set(),
    }),
    __resetMockSettings: () => {
      mockSettings = createMockSettings();
    },
  };
});

// Now we can import from the mock
const { __resetMockSettings } = jest.requireMock("@/stores/settingsStore");

// Mock fetch for tools
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve([
        {
          id: 1,
          name: "Tool1",
          is_secure: true,
          description: "Tool 1 description",
          component_type: "TOOL",
          image_url: "",
        },
        {
          id: 2,
          name: "print",
          is_secure: false,
          description: "Print tool description",
          component_type: "TOOL",
          image_url: "",
        },
      ]),
  } as Response)
);

describe("ToolSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMockSettings();
  });

  it("renders with initial values", async () => {
    render(<ToolSettings />);

    expect(screen.getByLabelText(/Hide Tools/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByText(/Default Tool/i)).toBeInTheDocument();

    // Wait for tools to load
    await waitFor(() => {
      expect(screen.getByText("Tool1")).toBeInTheDocument();
    });
  });

  it("fetches tools on mount", async () => {
    render(<ToolSettings />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/sidebarComponents?component_type=TOOL");
    });
  });

  it("updates title", async () => {
    render(<ToolSettings />);

    const input = screen.getByLabelText(/Title/i);
    fireEvent.change(input, { target: { value: "New Tools Title" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            title: "New Tools Title",
          }),
        })
      );
    });
  });

  it("toggles hide tools", async () => {
    render(<ToolSettings />);

    const checkbox = screen.getByLabelText(/Hide Tools/i);
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            hideTools: true,
          }),
        })
      );
    });
  });

  it("changes default tool", async () => {
    render(<ToolSettings />);

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Tool1" } });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            default_tool: "Tool1",
          }),
        })
      );
    });
  });

  it("toggles tool exclusion", async () => {
    render(<ToolSettings />);

    await waitFor(() => {
      const excludeCheckbox = screen.getAllByLabelText(/Exclude/i)[0];
      fireEvent.click(excludeCheckbox);
    });

    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Tools: expect.objectContaining({
            sidebarToolComponents: expect.arrayContaining([
              expect.objectContaining({
                id: 1,
                componentName: "Tool1",
                disable: true,
              }),
            ]),
          }),
        })
      );
    });
  });

  it("shows description modal when clicking description", async () => {
    render(<ToolSettings />);

    // Click the description
    await waitFor(() => {
      const descriptionInput = screen.getByDisplayValue("Tool 1 description");
      fireEvent.click(descriptionInput);
    });

    // Query the dialog with { hidden: true }
    const dialog = await screen.findByRole("dialog", { hidden: true });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Tool 1 description")).toBeInTheDocument();

    // Close the modal - also pass { hidden: true } for the button
    const closeButton = within(dialog).getByRole("button", { name: /close/i, hidden: true });
    fireEvent.click(closeButton);

    // Confirm the dialog disappears
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument();
    });
  });
});

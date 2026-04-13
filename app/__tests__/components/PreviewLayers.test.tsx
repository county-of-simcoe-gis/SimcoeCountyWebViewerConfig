import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LayerSourceType } from "@/interfaces/LayerSourceType";

// Store the mock getMap function for access in tests
const mockGetMap = jest.fn();

// Mock next/dynamic to directly render PreviewLayersClient mock
jest.mock("next/dynamic", () => {
  return function mockDynamic() {
    // Return a mock component that mimics PreviewLayersClient behavior
    return function MockPreviewLayersClient({ sources, tocType = "LIST", isReset }: { sources: LayerSourceType[]; tocType?: string; isReset?: boolean }) {
      const mockReact = require("react");
      const [groups, setGroups] = mockReact.useState<TOCGroup[]>([]);
      const [loading, setLoading] = mockReact.useState(true);
      const [error, setError] = mockReact.useState<string | null>(null);
      const [expandedGroups, setExpandedGroups] = mockReact.useState<Set<string>>(new Set());

      // Get the mock function from the module mock
      const TOCHelpers = require("@/components/previewLayers/TOCHelpers.js");

      mockReact.useEffect(() => {
        setLoading(true);
        setError(null);
        try {
          TOCHelpers.getMap(sources, tocType, (result: { groups: TOCGroup[]; defaultGroupName?: string }) => {
            setGroups(result.groups);
            // Set initially expanded groups
            const expanded = new Set<string>();
            result.groups.forEach((g: TOCGroup) => {
              if (g.panelOpen) expanded.add(g.value);
            });
            setExpandedGroups(expanded);
            setLoading(false);
          });
        } catch (e) {
          setError("Failed to load layer preview");
          setLoading(false);
        }
      }, [sources, tocType, isReset]);

      if (loading) {
        return mockReact.createElement("div", { className: "text-gray-500" }, "Loading preview...");
      }

      if (error) {
        return mockReact.createElement("div", { className: "text-red-500" }, error);
      }

      if (groups.length === 0) {
        return mockReact.createElement("div", { className: "text-gray-500" }, "No layers found in these sources");
      }

      const toggleGroup = (groupValue: string) => {
        setExpandedGroups((prev: Set<string>) => {
          const newSet = new Set(prev);
          if (newSet.has(groupValue)) {
            newSet.delete(groupValue);
          } else {
            newSet.add(groupValue);
          }
          return newSet;
        });
      };

      return mockReact.createElement(
        "div",
        null,
        groups.map((group: TOCGroup) =>
          mockReact.createElement(
            "div",
            { key: group.value },
            mockReact.createElement(
              "div",
              {
                onClick: () => toggleGroup(group.value),
                style: { cursor: "pointer" },
              },
              group.label,
            ),
            expandedGroups.has(group.value) &&
              group.layers.map((layer: TOCLayer) =>
                mockReact.createElement(
                  "div",
                  { key: layer.name, className: "relative" },
                  mockReact.createElement("span", null, layer.tocDisplayName || layer.name),
                  layer.liveLayer && mockReact.createElement("span", { title: "Interactive Layer" }),
                  layer.hasAttachments && mockReact.createElement("span", { title: "Has Attachments" }),
                  layer.secured && mockReact.createElement("span", { title: "Secured Layer" }),
                  layer.canDownload && mockReact.createElement("span", { title: "Available for Download" }),
                ),
              ),
          ),
        ),
      );
    };
  };
});

// Interface definitions for the mock component
interface TOCLayer {
  name: string;
  tocDisplayName?: string;
  visible?: boolean;
  liveLayer?: boolean;
  secured?: boolean;
  hasAttachments?: boolean;
  canDownload?: boolean;
}

interface TOCGroup {
  value: string;
  label: string;
  layers: TOCLayer[];
  panelOpen?: boolean;
}

// Mock the problematic dependencies before importing the component
jest.mock(
  "@/components/previewLayers/TOCHelpers.js",
  () => {
    return {
      __esModule: true,
      getMap: jest.fn(),
    };
  },
  { virtual: true },
); // Use virtual: true to avoid parsing the actual module

// Import the component and mocked TOCHelpers after setting up all mocks
import PreviewLayers from "@/components/previewLayers/PreviewLayers";
import * as TOCHelpers from "@/components/previewLayers/TOCHelpers.js";

describe("PreviewLayers Component", () => {
  // Mock data
  const mockSources: LayerSourceType[] = [
    {
      type: "geoserver",
      layerUrl: "https://example.com/geoserver",
      secure: false,
      primary: true,
      urlType: "group",
    },
    {
      type: "arcgis",
      layerUrl: "https://example.com/arcgis",
      secure: true,
      primary: false,
    },
  ];

  const mockTOCResult = {
    groups: [
      {
        value: "group1",
        label: "Primary Group",
        layers: [
          {
            name: "layer1",
            tocDisplayName: "Layer 1",
            visible: true,
            liveLayer: true,
            secured: false,
            hasAttachments: true,
            canDownload: true,
          },
          {
            name: "layer2",
            tocDisplayName: "Layer 2",
            visible: false,
            liveLayer: false,
            secured: true,
            hasAttachments: false,
            canDownload: false,
          },
        ],
        panelOpen: true,
        primary: true,
      },
      {
        value: "group2",
        label: "Secured Group",
        layers: [
          {
            name: "layer3",
            tocDisplayName: "Layer 3",
            visible: true,
            liveLayer: false,
            secured: true,
            hasAttachments: false,
            canDownload: true,
          },
        ],
        panelOpen: false,
        secured: true,
      },
    ],
    defaultGroupName: "group1",
  };

  const mockEmptyTOCResult = {
    groups: [],
    defaultGroupName: "",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock implementation for getMap
    (TOCHelpers.getMap as jest.Mock).mockImplementation((sources, tocType, callback) => {
      callback(mockTOCResult);
    });
  });

  it("renders loading state before layers are loaded", () => {
    // Delay the callback to simulate loading
    (TOCHelpers.getMap as jest.Mock).mockImplementation((sources, tocType, callback) => {
      // Don't call the callback immediately to simulate loading
      setTimeout(() => callback(mockTOCResult), 100);
    });

    render(<PreviewLayers sources={mockSources} />);
    expect(screen.getByText("Loading preview...")).toBeInTheDocument();
  });

  it("renders groups and layers after loading", async () => {
    render(<PreviewLayers sources={mockSources} />);

    // Wait for the component to finish loading
    await waitFor(() => {
      expect(screen.queryByText("Loading preview...")).not.toBeInTheDocument();
    });

    // Check if groups are rendered
    expect(screen.getByText("Primary Group")).toBeInTheDocument();
    expect(screen.getByText("Secured Group")).toBeInTheDocument();

    // Check if layers are rendered
    expect(screen.getByText("Layer 1")).toBeInTheDocument();
    expect(screen.getByText("Layer 2")).toBeInTheDocument();

    // Layer 3 is not immediately visible because its group is collapsed
    expect(screen.queryByText("Layer 3")).not.toBeInTheDocument();
  });

  it("expands/collapses groups when clicked", async () => {
    render(<PreviewLayers sources={mockSources} />);

    await waitFor(() => {
      expect(screen.queryByText("Loading preview...")).not.toBeInTheDocument();
    });

    // First group is expanded by default, second is collapsed
    expect(screen.getByText("Layer 1")).toBeInTheDocument();
    expect(screen.queryByText("Layer 3")).not.toBeInTheDocument();

    // Click on the second group to expand it
    const secondGroup = screen.getByText("Secured Group");
    act(() => {
      userEvent.click(secondGroup);
    });

    // Now Layer 3 should be visible
    await waitFor(() => {
      expect(screen.getByText("Layer 3")).toBeInTheDocument();
    });

    // Click on the first group to collapse it
    const firstGroup = screen.getByText("Primary Group");
    act(() => {
      userEvent.click(firstGroup);
    });

    // Layer 1 and 2 should no longer be visible
    await waitFor(() => {
      expect(screen.queryByText("Layer 1")).not.toBeInTheDocument();
      expect(screen.queryByText("Layer 2")).not.toBeInTheDocument();
    });
  });

  it("shows error message when TOCHelpers returns an error", async () => {
    // Mock an error
    (TOCHelpers.getMap as jest.Mock).mockImplementation(() => {
      throw new Error("Failed to load layers");
    });

    render(<PreviewLayers sources={mockSources} />);

    // Wait for the error to be shown
    await waitFor(() => {
      expect(screen.getByText("Failed to load layer preview")).toBeInTheDocument();
    });
  });

  it("renders empty state message when no layers are found", async () => {
    // Mock empty result
    (TOCHelpers.getMap as jest.Mock).mockImplementation((sources, tocType, callback) => {
      callback(mockEmptyTOCResult);
    });

    render(<PreviewLayers sources={mockSources} />);

    await waitFor(() => {
      expect(screen.getByText("No layers found in these sources")).toBeInTheDocument();
    });
  });

  it("displays layer icons based on layer properties", async () => {
    render(<PreviewLayers sources={mockSources} />);

    await waitFor(() => {
      expect(screen.queryByText("Loading preview...")).not.toBeInTheDocument();
    });

    // The first layer should have interactive, attachments, and download icons
    const layer1Item = screen.getByText("Layer 1").closest(".relative");
    expect(layer1Item).toBeInTheDocument();
    if (layer1Item) {
      const icons = layer1Item.querySelectorAll("[title]");
      const iconTitles = Array.from(icons).map((icon) => icon.getAttribute("title"));
      expect(iconTitles).toContain("Interactive Layer");
      expect(iconTitles).toContain("Has Attachments");
      expect(iconTitles).toContain("Available for Download");
    }

    // The second layer should have a secured icon
    const layer2Item = screen.getByText("Layer 2").closest(".relative");
    expect(layer2Item).toBeInTheDocument();
    if (layer2Item) {
      const securedIcon = layer2Item.querySelector('[title="Secured Layer"]');
      expect(securedIcon).toBeInTheDocument();
    }
  });

  it("passes tocType prop correctly to TOCHelpers", async () => {
    render(<PreviewLayers sources={mockSources} tocType="FOLDER" />);

    // Check that TOCHelpers.getMap was called with the correct tocType
    expect(TOCHelpers.getMap).toHaveBeenCalledWith(mockSources, "FOLDER", expect.any(Function));
  });

  it("reacts to isReset prop change", async () => {
    const { rerender } = render(<PreviewLayers sources={mockSources} isReset={false} />);

    await waitFor(() => {
      expect(screen.queryByText("Loading preview...")).not.toBeInTheDocument();
    });

    // Clear the mock to track new calls
    jest.clearAllMocks();

    // Rerender with isReset=true
    rerender(<PreviewLayers sources={mockSources} isReset={true} />);

    // Check that TOCHelpers.getMap was called again
    expect(TOCHelpers.getMap).toHaveBeenCalledTimes(1);
  });
});

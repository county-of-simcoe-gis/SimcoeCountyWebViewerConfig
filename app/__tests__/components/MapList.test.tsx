import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import MapList from "@/components/MapList";
import axiosInstance from "@/lib/axiosInstance";

// Mock axiosInstance methods
jest.mock("@/lib/axiosInstance", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

// Mock next/navigation for useRouter
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Sample data for testing - updated to match current MapConfigType interface
const fakeMaps = [
  {
    id: "1",
    map_name: "Test Map 1",
    changed_date: new Date("2023-10-01T12:00:00Z").toISOString(),
    changed_by: "User1",
    is_secured: true,
    is_default: false,
    is_archived: false,
    is_advertised: true,
    allowed_roles: "admin,editor",
    editor_roles: "editor",
    description: "Test map description 1",
    has_active_version: true, // Set to true so it shows with default filters
    total_versions: 3,
    active_version_count: 1,
  },
  {
    id: "2",
    map_name: "Test Map 2",
    changed_date: new Date("2023-10-02T12:00:00Z").toISOString(),
    changed_by: "User2",
    is_secured: false,
    is_default: true,
    is_archived: false,
    is_advertised: true,
    allowed_roles: "admin",
    editor_roles: "admin",
    description: "Test map description 2",
    has_active_version: true, // Set to true so it shows with default filters
    total_versions: 1,
    active_version_count: 1,
  },
  {
    id: "3",
    map_name: "Archived Map",
    changed_date: new Date("2023-09-01T12:00:00Z").toISOString(),
    changed_by: "User3",
    is_secured: false,
    is_default: false,
    is_archived: true, // This will be filtered out by default
    is_advertised: true,
    allowed_roles: "admin",
    editor_roles: "admin",
    description: "Archived test map",
    has_active_version: false,
    total_versions: 2,
    active_version_count: 0,
  },
];

describe("MapList Component", () => {
  beforeEach(() => {
    // Reset mocks before each test
    (axiosInstance.get as jest.Mock).mockReset();
    (axiosInstance.post as jest.Mock).mockReset();
  });

  test("renders map configurations from API with default filters applied", async () => {
    // Mock the API call for fetching maps
    (axiosInstance.get as jest.Mock).mockResolvedValueOnce({ data: fakeMaps });

    render(<MapList />);

    // Wait for the first map's name to appear in the document
    const firstMap = await screen.findByText("Test Map 1");
    expect(firstMap).toBeInTheDocument();

    // Check table headers exist
    expect(screen.getByText("MAP NAME")).toBeInTheDocument();
    expect(screen.getByText("CHANGED DATE")).toBeInTheDocument();
    expect(screen.getByText("CHANGED BY")).toBeInTheDocument();
    expect(screen.getByText("SECURED")).toBeInTheDocument();
    expect(screen.getByText("ADVERTISED")).toBeInTheDocument();
    expect(screen.getByText("ARCHIVED")).toBeInTheDocument();
    expect(screen.getByText("PUBLISHED")).toBeInTheDocument();
    expect(screen.getByText("VERSIONS")).toBeInTheDocument();
    expect(screen.getByText("ACTIONS")).toBeInTheDocument();

    // Verify both non-archived, published maps are rendered (default filters)
    expect(screen.getByText("Test Map 1")).toBeInTheDocument();
    expect(screen.getByText("Test Map 2")).toBeInTheDocument();

    // Archived map should not be visible due to default filter
    expect(screen.queryByText("Archived Map")).not.toBeInTheDocument();
  });

  test("shows archived maps when archived filter is changed", async () => {
    (axiosInstance.get as jest.Mock).mockResolvedValueOnce({ data: fakeMaps });
    render(<MapList />);

    // Wait for table to render
    await screen.findByText("Test Map 1");

    // Find the archived filter dropdown and change it to show all
    const archivedFilter = screen.getByLabelText("Filter by is archived");
    fireEvent.change(archivedFilter, { target: { value: "" } });

    // Also need to change the published filter since archived map has has_active_version: false
    const publishedFilter = screen.getByLabelText("Filter by has active version");
    fireEvent.change(publishedFilter, { target: { value: "" } });

    // Now the archived map should be visible
    await waitFor(() => {
      expect(screen.getByText("Archived Map")).toBeInTheDocument();
    });
  });

  test("filters map configurations based on input", async () => {
    (axiosInstance.get as jest.Mock).mockResolvedValueOnce({ data: fakeMaps });
    render(<MapList />);

    // Wait for both maps to be displayed
    await screen.findByText("Test Map 1");
    await screen.findByText("Test Map 2");

    // Get all filter input fields (they share the placeholder "Filter...")
    const filterInputs = screen.getAllByPlaceholderText("Filter...");
    // Assuming the first input belongs to the "map_name" filter, type "Test Map 1"
    const mapNameFilterInput = filterInputs[0];
    fireEvent.change(mapNameFilterInput, { target: { value: "Test Map 1" } });

    // Wait for filtering to take effect
    await waitFor(() => {
      expect(screen.getByText("Test Map 1")).toBeInTheDocument();
      expect(screen.queryByText("Test Map 2")).not.toBeInTheDocument();
    });
  });

  test("sorts map configurations when sort button is clicked", async () => {
    (axiosInstance.get as jest.Mock).mockResolvedValueOnce({ data: fakeMaps });
    render(<MapList />);

    // Wait for table to render
    await screen.findByText("Test Map 1");

    // Find the sort button for the "map_name" column by its text (the button includes the header text)
    const sortButton = screen.getByRole("button", { name: /map name/i });

    // First click: sort ascending (which in our fake data might not change the order)
    fireEvent.click(sortButton);

    // Second click: sort descending – "Test Map 2" should now be in the first row
    fireEvent.click(sortButton);

    // Wait for sorting to take effect and check the order
    await waitFor(() => {
      // Grab all table rows from the tbody (skip the header row)
      const allRows = screen.getAllByRole("row");
      const bodyRows = allRows.slice(1); // exclude header row
      expect(bodyRows[0]).toHaveTextContent("Test Map 2");
    });

    // Third click: removes sorting (no arrow icon); the order should revert to original
    fireEvent.click(sortButton);

    await waitFor(() => {
      const allRows = screen.getAllByRole("row");
      const bodyRows = allRows.slice(1); // exclude header row
      expect(bodyRows[0]).toHaveTextContent("Test Map 1");
    });
  });

  test("handles copy functionality", async () => {
    // Mock the API calls for copy functionality
    (axiosInstance.get as jest.Mock)
      .mockResolvedValueOnce({ data: fakeMaps }) // Initial map list
      .mockResolvedValueOnce({
        // Mock the version data call
        data: [{ id: "version-1", active: true }],
      });

    (axiosInstance.post as jest.Mock).mockResolvedValueOnce({
      status: 201,
      data: { parent_id: "new-map-id" },
    });

    render(<MapList />);

    // Wait for table to render
    await screen.findByText("Test Map 1");

    // Find and click the copy button for the first map
    const copyButtons = screen.getAllByText("Copy");
    fireEvent.click(copyButtons[0]);

    // Wait for the copy operation to complete
    await waitFor(() => {
      expect(axiosInstance.post).toHaveBeenCalledWith("/map/copy", {
        versionId: "version-1",
      });
    });
  });
});

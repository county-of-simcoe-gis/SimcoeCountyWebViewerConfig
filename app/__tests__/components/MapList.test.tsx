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

// Sample data for testing
const fakeMaps = [
  {
    id: "1",
    map_name: "Test Map 1",
    changed_date: new Date("2023-10-01T12:00:00Z").toISOString(),
    changed_by: "User1",
    is_secured: true,
    is_default: false,
    is_archived: false,
  },
  {
    id: "2",
    map_name: "Test Map 2",
    changed_date: new Date("2023-10-02T12:00:00Z").toISOString(),
    changed_by: "User2",
    is_secured: false,
    is_default: true,
    is_archived: false,
  },
];

describe("MapList Component", () => {
  beforeEach(() => {
    // Reset mocks before each test
    (axiosInstance.get as jest.Mock).mockReset();
    (axiosInstance.post as jest.Mock).mockReset();
  });

  test("renders map configurations from API", async () => {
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

    // Verify both maps are rendered
    expect(screen.getByText("Test Map 1")).toBeInTheDocument();
    expect(screen.getByText("Test Map 2")).toBeInTheDocument();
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

    // Grab all table rows from the tbody (skip the header row)
    const allRows = screen.getAllByRole("row");
    const bodyRows = allRows.slice(1); // exclude header row
    expect(bodyRows[0]).toHaveTextContent("Test Map 2");

    // Third click: removes sorting (no arrow icon); you can add further expectations if needed.
    fireEvent.click(sortButton);
  });
});

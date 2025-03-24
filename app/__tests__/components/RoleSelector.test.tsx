import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import RoleSelector from "@/components/RoleSelector";
import "@testing-library/jest-dom";

describe("RoleSelector Component", () => {
  const defaultProps = {
    roles: "admin,editor",
    onRolesChange: jest.fn(),
    availableRoles: ["admin", "editor", "viewer", "manager"],
    isLoading: false,
    isAdmin: true,
    isEditing: false,
    badgeColor: "primary" as const,
    label: "Test Roles",
    tooltip: "Select roles for testing",
    setIsEditing: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders with provided roles", () => {
    const { container } = render(<RoleSelector {...defaultProps} />);

    // Check if label is rendered
    expect(screen.getByText("Test Roles")).toBeInTheDocument();

    // Check if tooltip has the correct data-tip attribute
    const tooltipDiv = container.querySelector(".tooltip");
    expect(tooltipDiv).toHaveAttribute("data-tip", "Select roles for testing");

    // Check if both roles are displayed as badges
    expect(screen.getByText("admin")).toBeInTheDocument();
    expect(screen.getByText("editor")).toBeInTheDocument();
  });

  it("does not show input field when not in editing mode", () => {
    render(<RoleSelector {...defaultProps} />);

    // Input field should not be visible
    expect(screen.queryByPlaceholderText("Select or type a role")).not.toBeInTheDocument();

    // Add button should not be visible
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
  });

  it("shows input field and available roles when in editing mode", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Input field should be visible
    expect(screen.getByPlaceholderText("Select or type a role")).toBeInTheDocument();

    // Add button should be visible
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();

    // Role badges should have remove buttons
    const removeBadgeButtons = screen.getAllByRole("button", { name: "" }); // FaTimes button has no accessible name
    expect(removeBadgeButtons.length).toBe(2); // One for each role
  });

  it("calls onRolesChange when a role is removed", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Find all remove buttons (one per role badge)
    const removeBadgeButtons = screen.getAllByRole("button", { name: "" });

    // Click the first remove button (for 'admin' role)
    fireEvent.click(removeBadgeButtons[0]);

    // Check if onRolesChange was called with the correct roles
    expect(defaultProps.onRolesChange).toHaveBeenCalledWith("editor");
  });

  it("calls onRolesChange when a role is added", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field and add button
    const inputField = screen.getByPlaceholderText("Select or type a role");
    const addButton = screen.getByRole("button", { name: "Add" });

    // Type 'viewer' in the input field
    fireEvent.change(inputField, { target: { value: "viewer" } });

    // Click the add button
    fireEvent.click(addButton);

    // Check if onRolesChange was called with the correct roles
    expect(defaultProps.onRolesChange).toHaveBeenCalledWith("admin,editor,viewer");

    // Input should be cleared after adding
    expect(inputField).toHaveValue("");
  });

  it("does not add a role that already exists", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field and add button
    const inputField = screen.getByPlaceholderText("Select or type a role");
    const addButton = screen.getByRole("button", { name: "Add" });

    // Type 'admin' (which already exists) in the input field
    fireEvent.change(inputField, { target: { value: "admin" } });

    // Click the add button
    fireEvent.click(addButton);

    // Check that onRolesChange was not called
    expect(defaultProps.onRolesChange).not.toHaveBeenCalled();

    // Input should be cleared after attempted add
    expect(inputField).toHaveValue("");
  });

  it("allows admin users to add custom roles not in the available list", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field and add button
    const inputField = screen.getByPlaceholderText("Select or type a role");
    const addButton = screen.getByRole("button", { name: "Add" });

    // Type a custom role
    fireEvent.change(inputField, { target: { value: "custom-role" } });

    // Click the add button
    fireEvent.click(addButton);

    // Check if onRolesChange was called with the custom role added
    expect(defaultProps.onRolesChange).toHaveBeenCalledWith("admin,editor,custom-role");
  });

  it("shows error modal when non-admin tries to add a role not in available list", () => {
    render(<RoleSelector {...defaultProps} isAdmin={false} isEditing={true} />);

    // Get input field and add button
    const inputField = screen.getByPlaceholderText("Select or type a role");
    const addButton = screen.getByRole("button", { name: "Add" });

    // Type a custom role
    fireEvent.change(inputField, { target: { value: "custom-role" } });

    // Click the add button
    fireEvent.click(addButton);

    // Check if error modal appears
    expect(screen.getByText("Permission Error")).toBeInTheDocument();
    expect(screen.getByText(/Only administrators can add custom roles/)).toBeInTheDocument();

    // onRolesChange should not be called
    expect(defaultProps.onRolesChange).not.toHaveBeenCalled();
  });

  it("can close the error modal", () => {
    render(<RoleSelector {...defaultProps} isAdmin={false} isEditing={true} />);

    // Add a custom role as non-admin to trigger error
    const inputField = screen.getByPlaceholderText("Select or type a role");
    const addButton = screen.getByRole("button", { name: "Add" });
    fireEvent.change(inputField, { target: { value: "custom-role" } });
    fireEvent.click(addButton);

    // Check if error modal appears
    expect(screen.getByText("Permission Error")).toBeInTheDocument();

    // Close the modal
    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeButton);

    // Modal should disappear
    expect(screen.queryByText("Permission Error")).not.toBeInTheDocument();
  });

  it("filters available roles dropdown based on input", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field
    const inputField = screen.getByPlaceholderText("Select or type a role");

    // Type partial role name to filter
    fireEvent.change(inputField, { target: { value: "man" } });

    // The dropdown should show only 'manager'
    const dropdownItems = screen.getAllByRole("listitem");
    expect(dropdownItems.length).toBe(1);
    expect(dropdownItems[0].textContent).toBe("manager");
  });

  it("shows loading state when roles are being loaded", () => {
    render(<RoleSelector {...defaultProps} isLoading={true} isEditing={true} />);

    // Should show loading indicator
    expect(screen.getByText("Loading roles...")).toBeInTheDocument();
  });

  it("calls setIsEditing when input is clicked", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field
    const inputField = screen.getByPlaceholderText("Select or type a role");

    // Click the input field
    fireEvent.click(inputField);

    // Check if setIsEditing was called
    expect(defaultProps.setIsEditing).toHaveBeenCalled();
  });

  it("selects a role when clicked in dropdown", () => {
    render(<RoleSelector {...defaultProps} isEditing={true} />);

    // Get input field
    const inputField = screen.getByPlaceholderText("Select or type a role");

    // Click on a role in the dropdown
    const viewerOption = screen.getByText("viewer");
    fireEvent.click(viewerOption);

    // Input should now have the selected role
    expect(inputField).toHaveValue("viewer");
  });
});

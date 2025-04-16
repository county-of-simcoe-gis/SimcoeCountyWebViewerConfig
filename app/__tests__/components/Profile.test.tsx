// __tests__/Profile.test.tsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "@/components/Profile";
import { useSession } from "next-auth/react";

// Mock the Next.js router
jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

// Mock the auth session
jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

describe("Profile Component", () => {
  // Define test user data
  const mockUser = {
    name: "John Doe",
    email: "john.doe@example.com",
    roles: ["admin", "user"],
    locations: ["COUNTY OF SIMCOE"],
  };

  const mockSession = {
    data: {
      user: mockUser,
      expires: "2023-01-01",
    },
    status: "authenticated",
  };

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
  });

  it("renders user initials button when authenticated", () => {
    (useSession as jest.Mock).mockReturnValue(mockSession);

    render(<Profile />);

    const initialsButton = screen.getByText("JD");
    expect(initialsButton).toBeInTheDocument();
  });

  it("shows user profile popup when button is clicked", () => {
    (useSession as jest.Mock).mockReturnValue(mockSession);

    render(<Profile />);

    // Click the initials button
    const initialsButton = screen.getByText("JD");
    fireEvent.click(initialsButton);

    // Check if popup elements are displayed
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
    expect(screen.getByText("Roles:")).toBeInTheDocument();
    expect(screen.getByText("admin, user")).toBeInTheDocument();
    expect(screen.getByText("Locations:")).toBeInTheDocument();
    expect(screen.getByText("COUNTY OF SIMCOE")).toBeInTheDocument();
    expect(screen.getByText("Sign Out")).toBeInTheDocument();

    // Check that version is displayed
    expect(screen.getByText(/Version/)).toBeInTheDocument();
  });

  it("handles sign in when unauthenticated", () => {
    (useSession as jest.Mock).mockReturnValue({
      data: null,
      status: "unauthenticated",
    });

    render(<Profile />);

    const signInButton = screen.getByText("Sign In");
    expect(signInButton).toBeInTheDocument();
    expect(signInButton).toHaveAttribute("href", "/api/auth/signin");
  });

  it("shows loading state", () => {
    (useSession as jest.Mock).mockReturnValue({
      data: null,
      status: "loading",
    });

    render(<Profile />);

    // Check for loading spinner
    const loadingElement = screen.getByRole("button");
    expect(loadingElement).toBeInTheDocument();
    expect(loadingElement).toHaveAttribute("disabled");
  });

  it("handles names with comma format correctly", () => {
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          ...mockUser,
          name: "Doe, John",
        },
        expires: "2023-01-01",
      },
      status: "authenticated",
    });

    render(<Profile />);

    const initialsButton = screen.getByText("JD");
    expect(initialsButton).toBeInTheDocument();
  });
});

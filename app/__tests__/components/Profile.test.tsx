// __tests__/Profile.test.tsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "@/components/Profile";
import { useSession } from "next-auth/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import axiosInstance from "@/lib/axiosInstance";

// Mock window.matchMedia (required for ThemeProvider)
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock axiosInstance methods
jest.mock("@/lib/axiosInstance", () => ({
  get: jest.fn(),
}));

// Mock the Next.js router
jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

// Mock the auth session
jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

// Test wrapper with ThemeProvider
const renderWithThemeProvider = (component: React.ReactElement) => {
  return render(<ThemeProvider>{component}</ThemeProvider>);
};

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

    // Mock the axios call for environment
    (axiosInstance.get as jest.Mock).mockResolvedValue({
      data: { env: "test" },
    });
  });

  it("renders user initials button when authenticated", () => {
    (useSession as jest.Mock).mockReturnValue(mockSession);

    renderWithThemeProvider(<Profile />);

    const initialsButton = screen.getByText("JD");
    expect(initialsButton).toBeInTheDocument();
  });

  it("shows user profile popup when button is clicked", () => {
    (useSession as jest.Mock).mockReturnValue(mockSession);

    renderWithThemeProvider(<Profile />);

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

    renderWithThemeProvider(<Profile />);

    const signInButton = screen.getByText("Sign In");
    expect(signInButton).toBeInTheDocument();
    expect(signInButton).toHaveAttribute("href", "/api/auth/signin");
  });

  it("shows loading state", () => {
    (useSession as jest.Mock).mockReturnValue({
      data: null,
      status: "loading",
    });

    renderWithThemeProvider(<Profile />);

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

    renderWithThemeProvider(<Profile />);

    const initialsButton = screen.getByText("JD");
    expect(initialsButton).toBeInTheDocument();
  });
});

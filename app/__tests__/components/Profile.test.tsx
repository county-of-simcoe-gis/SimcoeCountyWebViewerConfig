import React from "react";
import { render, screen } from "@testing-library/react";
import Profile from "@/components/Profile";
import { useSession } from "next-auth/react";

// Mock the useSession hook from next-auth/react
jest.mock("next-auth/react");

const mockedUseSession = useSession as jest.Mock;

describe("Profile component", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("renders sign out link with user info when authenticated", () => {
    const mockSession = {
      user: {
        name: "John Doe",
        email: "john@example.com",
      },
    };
    mockedUseSession.mockReturnValue({
      status: "authenticated",
      data: mockSession,
    });

    render(<Profile />);

    // Verify that the Sign Out link is rendered with the correct text and attributes
    const signOutLink = screen.getByRole("link", {
      name: /Sign Out - John Doe \(john@example\.com\)/i,
    });
    expect(signOutLink).toBeInTheDocument();
    expect(signOutLink).toHaveAttribute("href", "/api/auth/signout");
    expect(signOutLink).toHaveAttribute("id", "signOutBtn");
  });

  test("renders sign in link when unauthenticated", () => {
    mockedUseSession.mockReturnValue({
      status: "unauthenticated",
      data: null,
    });

    render(<Profile />);

    // Verify that the Sign In link is rendered with the correct attributes
    const signInLink = screen.getByRole("link", { name: /Sign In/i });
    expect(signInLink).toBeInTheDocument();
    expect(signInLink).toHaveAttribute("href", "/api/auth/signin");
    expect(signInLink).toHaveAttribute("id", "signInBtn");
  });

  test("renders loading state when session is loading", () => {
    mockedUseSession.mockReturnValue({
      status: "loading",
      data: null,
    });

    render(<Profile />);

    // Verify that the loading text is rendered
    const loadingText = screen.getByText("Loading...");
    expect(loadingText).toBeInTheDocument();
  });
});

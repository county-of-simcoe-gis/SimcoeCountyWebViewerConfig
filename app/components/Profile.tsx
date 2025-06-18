"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";

// Define the User type more specifically if possible
interface CustomUser {
  name?: string | null;
  email?: string | null;
  roles?: string[] | null;
  locations?: string[] | null;
}

// Get application version from package.json via environment variable
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "4.0.0";

const Profile = () => {
  const { status, data: session } = useSession();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  const user = session?.user as CustomUser | undefined;

  // Helper function to get initials
  const getUserInitials = (name?: string | null): string => {
    if (!name) return "?";
    const trimmedName = name.trim();
    if (!trimmedName) return "?";

    let firstInitial = "";
    let lastInitial = "";

    if (trimmedName.includes(",")) {
      // Assume "Last, First" format
      const parts = trimmedName
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p);
      if (parts.length >= 2) {
        lastInitial = parts[0]?.[0] || "";
        firstInitial = parts[1]?.[0] || "";
      } else if (parts.length === 1) {
        firstInitial = parts[0]?.[0] || "";
      }
    } else {
      // Assume "First Last" format (or just First)
      const parts = trimmedName.split(" ").filter((p) => p);
      if (parts.length >= 2) {
        firstInitial = parts[0]?.[0] || "";
        lastInitial = parts[parts.length - 1]?.[0] || ""; // Initial of the last word
      } else if (parts.length === 1) {
        firstInitial = parts[0]?.[0] || "";
      }
    }

    const initials = `${firstInitial}${lastInitial}`.toUpperCase();
    return initials.length > 0 ? initials : "?";
  };

  const userInitials = getUserInitials(user?.name);

  // Close popup if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsPopupOpen(false);
      }
    };

    if (isPopupOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isPopupOpen]);

  return (
    <div className="relative" ref={popupRef}>
      {" "}
      {/* Use ref here */}
      {status === "authenticated" && user && (
        <div>
          <button
            onClick={() => setIsPopupOpen(!isPopupOpen)}
            className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold focus:outline-none ring-1 ring-white ring-opacity-50 ring-offset-1 ring-offset-blue-500 focus:ring-2 focus:ring-offset-2 focus:ring-blue-400"
            aria-label="User profile options"
          >
            {userInitials}
          </button>
          {isPopupOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-2 z-20 text-gray-800">
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="font-semibold">{user.name || "N/A"}</p>
                <p className="text-sm text-gray-600">{user.email || "N/A"}</p>
              </div>
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-medium">Roles:</p>
                <p className="text-sm text-gray-600">{user.roles?.join(", ") || "No roles assigned"}</p>
              </div>
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-medium">Locations:</p>
                <p className="text-sm text-gray-600">{user.locations?.join(", ") || "No locations assigned"}</p>
              </div>
              <Link
                href="/api/auth/signout"
                id="signOutBtn"
                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                onClick={() => setIsPopupOpen(false)} // Close popup on sign out click
              >
                Sign Out
              </Link>
              <div className="px-4 py-2 mt-1 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">Version {APP_VERSION}</p>
              </div>
            </div>
          )}
        </div>
      )}
      {status === "unauthenticated" && (
        <Link href="/api/auth/signin" id="signInBtn" className="btn btn-link text-primary-foreground">
          Sign In
        </Link>
      )}
      {status === "loading" && (
        <button className="btn btn-link text-primary-foreground" disabled>
          <span className="loading loading-spinner loading-xs"></span>
        </button>
      )}
    </div>
  );
};
export default Profile;

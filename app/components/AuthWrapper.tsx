"use client";
import React from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface AuthWrapperProps {
  children: React.ReactNode;
  loadingMessage?: string;
  showSignInPrompt?: boolean;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ children, loadingMessage = "Loading...", showSignInPrompt = true }) => {
  const { status } = useSession();

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-700 dark:text-gray-300">{loadingMessage}</p>
        </div>
      </div>
    );
  }

  // Show sign-in prompt if not authenticated
  if (status === "unauthenticated") {
    if (!showSignInPrompt) {
      return null;
    }

    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center p-8 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 rounded-lg shadow-lg max-w-md border border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-gray-600 dark:text-gray-400">You need to be signed in to access this page.</p>
          <Link href="/api/auth/signin" className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white rounded transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  // Render children only if authenticated
  return <>{children}</>;
};

export default AuthWrapper;

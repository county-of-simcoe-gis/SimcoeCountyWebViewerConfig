"use client";
import React from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface AuthWrapperProps {
  children: React.ReactNode;
  loadingMessage?: string;
  showSignInPrompt?: boolean;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ 
  children, 
  loadingMessage = "Loading...",
  showSignInPrompt = true 
}) => {
  const { status } = useSession();

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{loadingMessage}</p>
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
        <div className="text-center p-8 bg-card text-card-foreground rounded-lg shadow-lg max-w-md">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="mb-6 text-gray-600">You need to be signed in to access this page.</p>
          <Link
            href="/api/auth/signin"
            className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
          >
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
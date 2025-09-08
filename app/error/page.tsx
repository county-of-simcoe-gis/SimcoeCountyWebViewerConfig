"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  // Check if this is an access denied error
  const isAccessDenied = error === "AccessDenied";

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center p-8 bg-card text-card-foreground rounded-lg shadow-lg max-w-md">
        {isAccessDenied ? (
          <>
            <h1 className="text-2xl font-bold mb-4 text-red-600">Access Denied</h1>
            <p className="mb-4 text-gray-700">You do not have the required permissions to access this application.</p>
            <p className="mb-6 text-gray-600">Please contact your administrator if you believe you should have access to this system.</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-4 text-red-600">Authentication Error</h1>
            {error && <p className="mb-4 text-gray-700">Error details: {error}</p>}
            <p className="mb-6 text-gray-600">There was a problem with your authentication request. Please try again.</p>
          </>
        )}
        <Link href="/" className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors">
          Return to Home
        </Link>
      </div>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <ErrorContent />
    </Suspense>
  );
}

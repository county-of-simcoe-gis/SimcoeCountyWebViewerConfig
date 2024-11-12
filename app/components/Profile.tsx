"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
const Profile = () => {
  const { status, data: session } = useSession();

  return (
    <>
      {status === "authenticated" && (
        <Link href="/api/auth/signout" id="signOutBtn" className="btn btn-link text-white">
          Sign Out - {session?.user?.name} ({session?.user?.email})
        </Link>
      )}
      {status === "unauthenticated" && (
        <Link href="/api/auth/signin" id="signInBtn" className="btn btn-link text-white">
          Sign In
        </Link>
      )}
      {status === "loading" && <p className="btn btn-link text-white">Loading...</p>}
    </>
  );
};
export default Profile;

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Profile from "@/components/Profile";
import { useSession } from "next-auth/react";

const Header = () => {
  const pathname = usePathname();
  const { data: session } = useSession(); // eslint-disable-line @typescript-eslint/no-unused-vars

  const isActive = (path: string) => {
    return pathname === path ? "text-yellow-300" : "text-white";
  };

  return (
    <header className="bg-blue-500 shadow-lg relative z-50 h-12">
      <div className="flex justify-between items-center p-4 h-full">
        <div className="flex items-center space-x-2">
          <Link href="/" passHref>
            <button className="text-white" aria-label="logo-icon">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 4C9.24 4 7 6.24 7 9c0 2.85 2.92 7.21 5 9.88 2.11-2.69 5-7 5-9.88 0-2.76-2.24-5-5-5m0 7.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5"
                  opacity=".3"
                ></path>
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7M7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.88-2.88 7.19-5 9.88C9.92 16.21 7 11.85 7 9"></path>
                <circle cx="12" cy="9" r="2.5"></circle>
              </svg>
            </button>
          </Link>
          <Link href="/" passHref>
            <h1 className="text-white text-lg font-bold ml-2">OpenGIS Map Config</h1>
          </Link>
        </div>
        <nav className="flex space-x-4">
          <Link href="/" passHref>
            <button className={`btn btn-link ${isActive("/")}`}>Map Config List</button>
          </Link>

          <Profile />
        </nav>
      </div>
    </header>
  );
};

export default Header;

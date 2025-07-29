"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Profile from "@/components/Profile";
import { useSession } from "next-auth/react";
import { FaMapMarkedAlt, FaBars, FaTimes, FaQuestionCircle } from "react-icons/fa";
import React, { useState, useEffect } from "react";

const Header = () => {
  const pathname = usePathname();
  const { data: session } = useSession(); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [isMenuOpen, setIsMenuOpen] = useState(false); // State for mobile menu

  const isActive = (path: string) => {
    return pathname === path ? "text-yellow-300" : "text-white dark:text-gray-200";
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  return (
    <header className="bg-blue-500 dark:bg-gray-800 shadow-lg relative z-50 h-16 border-b border-blue-600 dark:border-gray-700">
      <div className="container mx-auto flex justify-between items-center p-4 h-full">
        <div className="flex items-center space-x-2">
          <Link href="/" passHref>
            <button className="text-white dark:text-gray-200" aria-label="logo-icon">
              <FaMapMarkedAlt className="w-8 h-8" />
            </button>
          </Link>
          <Link href="/" passHref>
            <h1 className="text-white dark:text-gray-200 text-lg font-bold ml-2">OpenGIS Map Config</h1>
          </Link>
        </div>
        <nav className="hidden md:flex space-x-4 items-center">
          <Link href="/" passHref>
            <button className={`btn btn-link ${isActive("/")} flex items-center space-x-1`}>
              <span>Map Config List</span>
            </button>
          </Link>
          <Link href="/help" passHref>
            <button className={`btn btn-link ${isActive("/help")} flex items-center space-x-1`}>
              <FaQuestionCircle className="w-4 h-4" />
              <span>Help</span>
            </button>
          </Link>

          <Profile />
        </nav>
        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button onClick={toggleMenu} className="text-white dark:text-gray-200 focus:outline-none">
            {isMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <nav className="md:hidden absolute top-16 left-0 w-full bg-blue-600 dark:bg-gray-700 shadow-lg py-4 border-b border-blue-700 dark:border-gray-600">
          <div className="container mx-auto flex flex-col items-center space-y-4">
            <Link href="/" passHref>
              <button className={`btn btn-link ${isActive("/")} flex items-center space-x-1 w-full justify-center`}>
                <span>Map Config List</span>
              </button>
            </Link>
            <Link href="/help" passHref>
              <button className={`btn btn-link ${isActive("/help")} flex items-center space-x-1 w-full justify-center`}>
                <FaQuestionCircle className="w-4 h-4" />
                <span>Help</span>
              </button>
            </Link>
            <div className="w-full flex justify-center pt-2">
              <Profile />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;

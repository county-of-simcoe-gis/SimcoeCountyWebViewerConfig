"use client";

import { useTheme } from "./ThemeProvider";
import { FaSun, FaMoon, FaLaptop } from "react-icons/fa";

export default function ThemeToggle() {
  const { theme, setTheme, effectiveTheme } = useTheme();

  return (
    <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Theme</p>
      <div className="flex justify-between items-center space-y-2">
        <div className="flex flex-col space-y-2 w-full">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={theme === "light"} onChange={() => setTheme("light")} className="radio radio-sm radio-primary" />
            <FaSun className="h-4 w-4 text-amber-500" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Light</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={theme === "dark"} onChange={() => setTheme("dark")} className="radio radio-sm radio-primary" />
            <FaMoon className="h-4 w-4 text-indigo-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Dark</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="radio" checked={theme === "system"} onChange={() => setTheme("system")} className="radio radio-sm radio-primary" />
            <FaLaptop className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">System ({effectiveTheme === "dark" ? "Dark" : "Light"})</span>
          </label>
        </div>
      </div>
    </div>
  );
}

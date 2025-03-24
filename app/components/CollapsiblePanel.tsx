import React, { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

interface CollapsiblePanelProps {
  title: string;
  defaultOpen: boolean;
  onToggle?: () => void;
  isOpen?: boolean;
  children: React.ReactNode;
}

const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({ title, defaultOpen, onToggle, isOpen, children }) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  // Use isOpen if provided, otherwise use internal state
  const isPanelOpen = isOpen !== undefined ? isOpen : internalOpen;

  const handleToggle = () => {
    if (isOpen === undefined) {
      setInternalOpen(!internalOpen);
    }
    if (onToggle) {
      onToggle();
    }
  };

  return (
    <div>
      <button
        className="flex justify-between w-full px-4 py-2 text-sm font-medium text-left text-gray-900 bg-gray-100 hover:bg-gray-200 focus:outline-none focus-visible:ring focus-visible:ring-purple-500 focus-visible:ring-opacity-75"
        onClick={handleToggle}
      >
        <span>{title}</span>
        <FaChevronDown className={`${isPanelOpen ? "transform rotate-180" : ""} w-5 h-5 text-gray-500`} />
      </button>
      {isPanelOpen && <div className="px-4 pt-4 pb-2 text-sm text-gray-500">{children}</div>}
    </div>
  );
};

export default CollapsiblePanel;

import React from "react";
import { FaInfoCircle } from "react-icons/fa";

interface TooltipProps {
  text: string;
  className?: string;
  testId?: string;
}

const Tooltip: React.FC<TooltipProps> = ({ text, className = "", testId }) => {
  // Add default positioning for better modal compatibility
  const defaultClassName = className || "tooltip-left";
  
  return (
    <div className={`tooltip ${defaultClassName}`} data-tip={text} data-testid={testId}>
      <FaInfoCircle className="w-4 h-4 text-blue-500" />
    </div>
  );
};

export default Tooltip;

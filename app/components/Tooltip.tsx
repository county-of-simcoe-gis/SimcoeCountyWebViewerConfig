import React from "react";
import { FaInfoCircle } from "react-icons/fa";

interface TooltipProps {
  text: string;
  className?: string;
  testId?: string;
}

const Tooltip: React.FC<TooltipProps> = ({ text, className = "", testId }) => {
  return (
    <div className={`tooltip ${className}`} data-tip={text} data-testid={testId}>
      <FaInfoCircle className="w-4 h-4 text-blue-500" />
    </div>
  );
};

export default Tooltip;

import { FaExternalLinkAlt } from "react-icons/fa";
import React from "react";
import RevertButton from "./RevertButton";
import Tooltip from "./Tooltip";
interface URLInputProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  field?: string;
  tooltip?: string;
  placeholder?: string;
}

const URLInput: React.FC<URLInputProps> = ({ label, value, onChange, error, field, tooltip, placeholder }) => (
  <div className="form-control">
    <label className="label">
      <div className="flex items-center gap-2">
        <span className="label-text">{label}</span>
        {tooltip && <Tooltip text={tooltip} />}
        {field && <RevertButton field={field} />}
      </div>
    </label>
    <div className="relative">
      <input
        type="text"
        className={`input input-bordered w-full ${error ? "input-error" : ""}`}
        value={value ?? ""}
        onChange={onChange}
        title={placeholder ??`Enter the ${label.toLowerCase()}`}
        placeholder={placeholder ?? `Enter ${label.toLowerCase()}`}
      />
      {value && (
        <button className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500" onClick={() => window.open(value, "_blank")} title="Open URL in new window">
          <FaExternalLinkAlt />
        </button>
      )}
    </div>
    {error && <span className="text-error text-sm mt-1">{error}</span>}
  </div>
);

export default URLInput;

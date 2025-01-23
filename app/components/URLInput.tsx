import { FaExternalLinkAlt } from "react-icons/fa";
import React from "react";

interface URLInputProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
}

const URLInput: React.FC<URLInputProps> = ({ label, value, onChange, error }) => (
  <div className="form-control">
    <label className="label">
      <span className="label-text">{label}</span>
    </label>
    <div className="relative">
      <input
        type="text"
        className={`input input-bordered w-full ${error ? "input-error" : ""}`}
        value={value}
        onChange={onChange}
        title={`Enter the ${label.toLowerCase()}`}
        placeholder={`Enter ${label.toLowerCase()}`}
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

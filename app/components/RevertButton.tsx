import React from "react";
import { FaUndo } from "react-icons/fa";
import { useSettingsStore } from "@/stores/settingsStore";

interface RevertButtonProps {
  field: string;
}

const RevertButton: React.FC<RevertButtonProps> = ({ field }) => {
  const { isFieldChanged, revertField } = useSettingsStore();

  // Add null check for test environment where isFieldChanged might be undefined
  const isVisible = typeof isFieldChanged === "function" ? isFieldChanged(field) : false;

  if (!isVisible) return null;

  const handleRevert = (e: React.MouseEvent) => {
    e.preventDefault();
    const [tab, ...fieldParts] = field.split(".");

    // Only call revertField if it exists (for tests)
    if (typeof revertField === "function") {
      // Revert the field in the store
      revertField(fieldParts.join("."), tab);
      console.log(`Field reverted: ${field}`);
    } else {
      console.warn("revertField function not available");
    }
  };

  return (
    <button onClick={handleRevert} className="hover:-rotate-45 transition-transform duration-200 text-warning ml-2" title="Revert to original value">
      <FaUndo className="size-[8px]" />
    </button>
  );
};

export default RevertButton;

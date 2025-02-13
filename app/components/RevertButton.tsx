import React from "react";
import { FaUndo } from "react-icons/fa";
import { useSettingsStore } from "@/stores/settingsStore";

interface RevertButtonProps {
  field: string;
}

const RevertButton: React.FC<RevertButtonProps> = ({ field }) => {
  const { isFieldChanged, revertField } = useSettingsStore();
  const isVisible = isFieldChanged(field);

  if (!isVisible) return null;

  const handleRevert = (e: React.MouseEvent) => {
    e.preventDefault();
    const [tab, ...fieldParts] = field.split(".");
    revertField(fieldParts.join("."), tab);
  };

  return (
    <button onClick={handleRevert} className="hover:-rotate-45 transition-transform duration-200 text-warning ml-2" title="Revert to original value">
      <FaUndo className="size-[8px]" />
    </button>
  );
};

export default RevertButton;

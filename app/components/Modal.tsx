"use client";
import React from "react";
import { useModalStore } from "@/stores/modalStore";

const Modal: React.FC = () => {
  const { isOpen, setIsOpen, children, callback } = useModalStore();
  const handleClose = () => {
    setIsOpen(false);
    if (callback) {
      callback();
    }
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div
        className="fixed inset-0 bg-gray-900 dark:bg-black opacity-75"
        onClick={() => {
          //handleClose;
        }}
      ></div>
      <div className="relative bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 rounded-lg shadow-lg w-11/12 md:w-4/5 h-4/5 p-6 z-10 border border-gray-200 dark:border-gray-700">
        <button className="absolute top-2 right-2 btn btn-sm btn-circle z-10" onClick={handleClose} title="Close Window">
          ✕
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;

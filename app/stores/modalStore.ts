import { create } from "zustand";

interface ModalState {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  children?: React.ReactNode;
  setChildren: (children: React.ReactNode) => void;
  callback?: any;
}

export const useModalStore = create<ModalState>((set, get) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen: isOpen }),
  children: null,
  setChildren: (children) => set({ children }),
}));

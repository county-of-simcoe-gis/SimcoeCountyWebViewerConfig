// stores/globalStore.ts
import axiosInstance from "@/lib/axiosInstance";
import { tbl_municipality_lookup } from "@prisma/client";
import { create } from "zustand";

interface GlobalState {
  municipalities: tbl_municipality_lookup[];
  setMunicipalities: (municipalities: tbl_municipality_lookup[]) => void;
  fetchMunicipalities: () => Promise<void>;
}

export const useGlobalStore = create<GlobalState>((set, get) => ({
  municipalities: [],
  setMunicipalities: (municipalities) => set({ municipalities }),
  fetchMunicipalities: async () => {
    if (get().municipalities.length > 0) {
      return;
    }
    try {
      const response = await axiosInstance.get<tbl_municipality_lookup[]>("/municipalities");
      set({ municipalities: response.data });
    } catch (error: unknown) {
      // Don't log 401 errors as they are expected when not authenticated
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status !== 401) {
        console.error("Error fetching municipalities:", error);
      }
    }
  },
}));

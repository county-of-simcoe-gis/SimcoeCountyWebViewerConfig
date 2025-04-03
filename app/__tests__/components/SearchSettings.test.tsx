import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SearchSettings from "@/components/SearchSettings";
import { SessionProvider } from "next-auth/react";
import { SettingsType } from "@/interfaces/SettingsType";
import { useGlobalStore } from "@/stores/globalStore";

// Mock the stores
const mockUpdateSettings = jest.fn();
const mockFetchMunicipalities = jest.fn();

jest.mock("@/stores/settingsStore", () => {
  let mockSettings = {
    Search: {
      hideSearch: false,
      placeHolder: "Test Placeholder",
      hideTypes: false,
      defaultSearchType: { value: "All", label: "All" },
      municipality: "",
    },
  } as unknown as SettingsType;

  return {
    useSettingsStore: () => ({
      settings: mockSettings,
      searchCategories: ["All", "Type1", "Type2"],
      handleChange: (newSettings: Partial<SettingsType>) => {
        if (newSettings.Search) {
          mockUpdateSettings(newSettings);
          mockSettings = {
            ...mockSettings,
            Search: { ...mockSettings.Search, ...newSettings.Search },
          };
        }
      },
      isFieldChanged: () => false,
    }),
  };
});

const mockGlobalStore = {
  municipalities: [{ name: "Muni1" }, { name: "Muni2" }],
  fetchMunicipalities: mockFetchMunicipalities,
};

jest.mock("@/stores/globalStore", () => ({
  useGlobalStore: jest.fn(() => mockGlobalStore),
}));

jest.mock("next-auth/react", () => ({
  useSession: () => ({
    data: { user: { locations: ["Muni1"] } },
    status: "authenticated",
  }),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const renderSearchSettings = () => {
  return render(
    <SessionProvider session={null}>
      <SearchSettings />
    </SessionProvider>
  );
};

describe("SearchSettings Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders with initial values", () => {
    renderSearchSettings();
    expect(screen.getByLabelText(/Municipality/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Placeholder Text/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Hide Types Filter/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Default Search Type/i)).toBeInTheDocument();
  });

  it("fetches municipalities on mount if empty", async () => {
    (jest.mocked(useGlobalStore) as jest.Mock).mockReturnValueOnce({
      municipalities: [],
      fetchMunicipalities: mockFetchMunicipalities,
    });

    renderSearchSettings();
    expect(mockFetchMunicipalities).toHaveBeenCalled();
  });

  it("updates placeholder text", async () => {
    renderSearchSettings();
    const input = screen.getByLabelText(/Placeholder Text/i);
    fireEvent.change(input, { target: { value: "New Placeholder" } });
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Search: expect.objectContaining({
            placeHolder: "New Placeholder",
          }),
        })
      );
    });
  });

  it("toggles hide types filter", async () => {
    renderSearchSettings();
    const checkbox = screen.getByLabelText(/Hide Types Filter/i);
    fireEvent.click(checkbox);
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Search: expect.objectContaining({
            hideTypes: true,
          }),
        })
      );
    });
  });

  it("toggles hide search", async () => {
    renderSearchSettings();
    const checkbox = screen.getByLabelText(/Hide Search/i);
    fireEvent.click(checkbox);
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(expect.objectContaining({ Search: expect.objectContaining({ hideSearch: true }) }));
    });
  });

  it("changes default search type", async () => {
    renderSearchSettings();
    const select = screen.getByLabelText(/Default Search Type/i);
    fireEvent.change(select, { target: { value: "Type1" } });
    await waitFor(() => {
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          Search: expect.objectContaining({
            defaultSearchType: expect.objectContaining({
              value: "Type1",
              label: "Type1",
            }),
          }),
        })
      );
    });
  });
});

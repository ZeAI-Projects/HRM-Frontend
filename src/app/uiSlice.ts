import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { storageService } from "@/services/storage/localStorage";

export type ThemeMode = "light" | "dark";

interface UiBanner {
  id: string;
  tone: "info" | "success" | "error";
  message: string;
}

interface UiState {
  theme: ThemeMode;
  banner: UiBanner | null;
}

const storedTheme = storageService.get<ThemeMode>("zeka_theme_mode", "light");

const initialState: UiState = {
  theme: storedTheme,
  banner: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === "light" ? "dark" : "light";
      storageService.set("zeka_theme_mode", state.theme);
    },
    showBanner(state, action: PayloadAction<Omit<UiBanner, "id">>) {
      state.banner = {
        id: String(Date.now()),
        ...action.payload,
      };
    },
    dismissBanner(state) {
      state.banner = null;
    },
  },
});

export const { toggleTheme, showBanner, dismissBanner } = uiSlice.actions;
export default uiSlice.reducer;

import React, { createContext, useContext } from "react";
import { C, PALETTES, type ThemeColors, type ThemeMode } from "@/lib/theme";

type ThemeCtx = {
  mode: ThemeMode;
  colors: ThemeColors;
};

const DARK_CTX: ThemeCtx = {
  mode: "dark",
  colors: PALETTES.dark,
};

const ThemeContext = createContext<ThemeCtx>(DARK_CTX);

// Relaxxoo is permanently dark mode (Obsidian Red).
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  Object.assign(C, PALETTES.dark);
  return <ThemeContext.Provider value={DARK_CTX}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

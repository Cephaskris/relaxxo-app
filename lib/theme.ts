// Relaxxo design tokens — Ice White (#F5FEFF) + Powder Blue (#AAC0E1) + Deep Royal Navy (#0E2F76)
// and Royal Navy dark mode.

export type ThemeMode = "light" | "dark";

export const PALETTES = {
  light: {
    bg: "#F5FEFF",
    card: "#FFFFFF",
    ink: "#0E2F76",
    brand: "#0E2F76",
    muted: "#475D82",
    line: "#D2E0F2",
    soft: "#E4EEFA",
    lime: "#AAC0E1",
    accent: "#0E2F76",
    goldSoft: "#0E2F76",
    nav: "#EAF2FC",
    danger: "#B4381F",
    dangerSoft: "#FBE9E4",
    success: "#0E2F76",
    onLime: "#0E2F76",
    onBrand: "#F5FEFF",
    placeholder: ["#0E2F76", "#AAC0E1", "#224CA8", "#475D82"],
  },
  dark: {
    bg: "#081B4B",
    card: "#0E2F76",
    ink: "#F5FEFF",
    brand: "#224CA8",
    muted: "#B8CBE8",
    line: "#24499B",
    soft: "#183D8F",
    lime: "#AAC0E1",
    accent: "#AAC0E1",
    goldSoft: "#F5FEFF",
    nav: "#06143A",
    danger: "#F87171",
    dangerSoft: "#3F1D1D",
    success: "#AAC0E1",
    onLime: "#0E2F76",
    onBrand: "#F5FEFF",
    placeholder: ["#224CA8", "#AAC0E1", "#0E2F76", "#183D8F"],
  },
} as const;

export type ThemeColors = {
  bg: string;
  card: string;
  ink: string;
  brand: string;
  muted: string;
  line: string;
  soft: string;
  lime: string;
  accent: string;
  goldSoft: string;
  nav: string;
  danger: string;
  dangerSoft: string;
  success: string;
  onLime: string;
  onBrand: string;
  placeholder: readonly string[];
};

export const C: ThemeColors = { ...PALETTES.light };

export const F = {
  light: "Outfit_300Light",
  regular: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  semibold: "Outfit_600SemiBold",
};

export const R = { pill: 999, card: 28, field: 20 };

export const ICON = { size: 24, stroke: 2.2 };

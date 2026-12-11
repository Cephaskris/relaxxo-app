// Relaxxoo design tokens — Obsidian (#161616) + Crimson (#DA0D12) + Deep Burgundy (#80060B)
// + Charcoal (#424141) + Stone (#666362) + Silver (#CBCAC8).

export type ThemeMode = "light" | "dark";

export const PALETTES = {
  dark: {
    bg: "#161616",
    card: "#222121",
    ink: "#FFFFFF",
    brand: "#80060B",
    muted: "#CBCAC8",
    line: "#424141",
    soft: "#2E2D2D",
    lime: "#DA0D12",
    accent: "#DA0D12",
    goldSoft: "#FFFFFF",
    nav: "#1E1D1D",
    danger: "#FF6B6B",
    dangerSoft: "#3B1517",
    success: "#22C55E",
    onLime: "#FFFFFF",
    onBrand: "#FFFFFF",
    placeholder: ["#80060B", "#424141", "#DA0D12", "#666362"],
  },
  light: {
    bg: "#F7F6F5",
    card: "#FFFFFF",
    ink: "#161616",
    brand: "#161616",
    muted: "#666362",
    line: "#CBCAC8",
    soft: "#ECEBE9",
    lime: "#DA0D12",
    accent: "#80060B",
    goldSoft: "#80060B",
    nav: "#EAE9E7",
    danger: "#80060B",
    dangerSoft: "#FBE9EA",
    success: "#166534",
    onLime: "#FFFFFF",
    onBrand: "#FFFFFF",
    placeholder: ["#161616", "#80060B", "#424141", "#666362"],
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

export const C: ThemeColors = { ...PALETTES.dark };

export const F = {
  light: "Outfit_300Light",
  regular: "Outfit_400Regular",
  medium: "Outfit_500Medium",
  semibold: "Outfit_600SemiBold",
};

export const R = { pill: 999, card: 28, field: 20 };

export const ICON = { size: 24, stroke: 2.2 };

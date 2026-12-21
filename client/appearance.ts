import type { PluginTheme } from "@getpaseo/plugin";
import type { ColorChoice, HexColor, HostIcon, HostPaint } from "../shared/appearance";

// Sync: Paseo packages/app/src/hosts/host-icon-glyph.tsx draws each host icon with these Lucide glyphs.
export const HOST_ICON_GLYPHS: Record<HostIcon, string> = {
  server: "Server",
  laptop: "Laptop",
  desktop: "Monitor",
  mini: "Computer",
  workstation: "PcCase",
  cloud: "Cloud",
  container: "Container",
  board: "Cpu",
  terminal: "Terminal",
};

// Sync: settings.host.appearance.{icon,color}.options in Paseo packages/app/src/i18n/resources/en.ts.
export const HOST_ICON_LABELS: Record<HostIcon, string> = {
  server: "Server",
  laptop: "Laptop",
  desktop: "Desktop",
  mini: "Mini",
  workstation: "Workstation",
  cloud: "Cloud",
  container: "Container",
  board: "Single-board PC",
  terminal: "Terminal",
};

export const COLOR_CHOICE_LABELS: Record<ColorChoice, string> = {
  none: "Default",
  violet: "Violet",
  sky: "Sky",
  emerald: "Emerald",
  orange: "Orange",
  pink: "Pink",
  indigo: "Indigo",
  teal: "Teal",
  red: "Red",
  amber: "Amber",
  blue: "Blue",
  custom: "Custom",
};

type IdentityColor = Exclude<HostPaint, "none" | HexColor>;

// Sync: IDENTITY_COLORS in Paseo packages/app/src/styles/identity-colors.ts, the fill of a color
// swatch on both schemes.
const SWATCH: Record<IdentityColor, string> = {
  violet: "#7a6aa8",
  sky: "#3d7ea6",
  emerald: "#388068",
  orange: "#a4673a",
  pink: "#b05c80",
  indigo: "#6a70b8",
  teal: "#368080",
  red: "#b06260",
  amber: "#8f7838",
  blue: "#5179b0",
};

function isHex(paint: HostPaint): paint is HexColor {
  return paint.startsWith("#");
}

export function swatchFill(paint: HostPaint): string {
  if (paint === "none") return "transparent";
  return isHex(paint) ? paint : SWATCH[paint];
}

/** The color typed into the Custom color field, as #rrggbb, or null while it is not one yet. */
export function parseHexColor(text: string): HexColor | null {
  const hex = /^#?([0-9a-f]{6})$/i.exec(text.trim())?.[1];
  return hex ? `#${hex.toLowerCase()}` : null;
}

// Sync: IDENTITY_FOREGROUND_LIGHT and IDENTITY_FOREGROUND_DARK in Paseo
// packages/app/src/styles/identity-colors.ts, the colors of host badges on each scheme.
const FOREGROUND: Record<"light" | "dark", Record<IdentityColor, string>> = {
  light: {
    violet: "#6d49b5",
    sky: "#3d6985",
    emerald: "#3e6e5d",
    orange: "#845838",
    pink: "#974168",
    indigo: "#5251c2",
    teal: "#3e6d6c",
    red: "#9c4243",
    amber: "#716239",
    blue: "#39649e",
  },
  dark: {
    violet: "#a392d5",
    sky: "#6aa6ce",
    emerald: "#6cae96",
    orange: "#cc8f64",
    pink: "#d87da3",
    indigo: "#9299d5",
    teal: "#6cacab",
    red: "#d88381",
    amber: "#b29d64",
    blue: "#7ba1d5",
  },
};

/** Perceived brightness from 0 to 1 of a #rgb or #rrggbb color, or null for any other notation. */
function brightness(color: string): number | null {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

// The plugin theme does not say which scheme is on, so read it off the surface color.
function colorScheme(theme: PluginTheme): "light" | "dark" {
  return (brightness(theme.colors.surface0) ?? 0) > 0.5 ? "light" : "dark";
}

export function hostIconColor(theme: PluginTheme, paint: HostPaint): string {
  if (paint === "none") return theme.colors.foregroundMuted;
  return isHex(paint) ? paint : FOREGROUND[colorScheme(theme)][paint];
}

// Sync: darkShadow.md and lightShadow.md in Paseo packages/app/src/styles/theme.ts, the shadow
// under Paseo's menus.
const MENU_SHADOW = {
  dark: { shadowColor: "rgba(0, 0, 0, 0.20)", shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
  light: { shadowColor: "rgba(0, 0, 0, 0.04)", shadowOffset: { width: 0, height: 4 }, shadowRadius: 16 },
} as const;

export function menuShadow(theme: PluginTheme): (typeof MENU_SHADOW)["dark" | "light"] {
  return MENU_SHADOW[colorScheme(theme)];
}

// Paseo's light theme sets surface2 equal to surfaceSidebar (#f4f4f5), so surface2 hover fills
// vanish there; translucent ink overlays match Paseo's sidebar hover/selected contrast steps.
const ROW_FILLS = {
  light: { hover: "rgba(0, 0, 0, 0.07)", pressed: "rgba(0, 0, 0, 0.13)" },
  dark: { hover: "rgba(255, 255, 255, 0.07)", pressed: "rgba(255, 255, 255, 0.11)" },
} as const;

export function rowHoverFill(theme: PluginTheme): string {
  return ROW_FILLS[colorScheme(theme)].hover;
}

export function rowPressedFill(theme: PluginTheme): string {
  return ROW_FILLS[colorScheme(theme)].pressed;
}

import type { PluginTheme } from "@getpaseo/plugin";
import type { HostColor, HostIcon } from "../shared/appearance";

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

type IdentityColor = Exclude<HostColor, "none">;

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

export function hostIconColor(theme: PluginTheme, color: HostColor): string {
  if (color === "none") return theme.colors.foregroundMuted;
  return FOREGROUND[colorScheme(theme)][color];
}

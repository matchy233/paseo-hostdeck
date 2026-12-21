import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

// Sync: Paseo packages/app/src/hosts/appearance.ts (HOST_ICONS) and
// packages/app/src/styles/identity-colors.ts (IDENTITY_COLOR_NAMES).
export const HOST_ICONS = [
  "server",
  "laptop",
  "desktop",
  "mini",
  "workstation",
  "cloud",
  "container",
  "board",
  "terminal",
] as const;

export const HOST_COLORS = [
  "none",
  "violet",
  "sky",
  "emerald",
  "orange",
  "pink",
  "indigo",
  "teal",
  "red",
  "amber",
  "blue",
] as const;

export type HostIcon = (typeof HOST_ICONS)[number];
export type HostColor = (typeof HOST_COLORS)[number];
export type HexColor = `#${string}`;
/** What a host icon is drawn in: one of Paseo's colors or a color the user typed. */
export type HostPaint = HostColor | HexColor;

export const COLOR_CHOICES = [...HOST_COLORS, "custom"] as const;
export type ColorChoice = (typeof COLOR_CHOICES)[number];

export const appearanceSettings = defineSettings({
  id: "appearance",
  scope: "host",
  version: 1,
  schema: z.object({
    icon: z.enum(HOST_ICONS).default("server"),
    color: z.enum(COLOR_CHOICES).default("none"),
    customColor: z
      .custom<HexColor>((value) => typeof value === "string" && /^#[0-9a-f]{6}$/.test(value))
      .default("#7a6aa8"),
  }),
});

export function hostPaint({ color, customColor }: { color: ColorChoice; customColor: HexColor }): HostPaint {
  return color === "custom" ? customColor : color;
}

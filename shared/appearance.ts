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

export const appearanceSettings = defineSettings({
  id: "appearance",
  scope: "host",
  version: 1,
  schema: z.object({
    icon: z.enum(HOST_ICONS).default("server"),
    color: z.enum(HOST_COLORS).default("none"),
  }),
});

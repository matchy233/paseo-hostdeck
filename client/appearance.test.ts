import type { PluginTheme } from "@getpaseo/plugin";
import { describe, expect, it } from "vitest";
import { hostIconColor } from "./appearance";

function themeOn(surface0: string): PluginTheme {
  return {
    colors: {
      surface0,
      surface1: surface0,
      surface2: surface0,
      border: "#888888",
      foreground: "#000000",
      foregroundMuted: "#777777",
      accent: "#0000ff",
      accentForeground: "#ffffff",
      statusSuccess: "#00ff00",
      statusWarning: "#ffff00",
      statusDanger: "#ff0000",
    },
  };
}

describe("hostIconColor", () => {
  it("draws an uncolored host in the muted text color, like Paseo", () => {
    expect(hostIconColor(themeOn("#ffffff"), "none")).toBe("#777777");
  });

  it("uses Paseo's light foreground on a light sidebar", () => {
    expect(hostIconColor(themeOn("#fafafa"), "violet")).toBe("#6d49b5");
  });

  it("uses Paseo's dark foreground on a dark sidebar", () => {
    expect(hostIconColor(themeOn("#18181b"), "violet")).toBe("#a392d5");
  });

  it("reads a short hex light surface as light", () => {
    expect(hostIconColor(themeOn("#fff"), "violet")).toBe("#6d49b5");
  });

  it("falls back to the dark foreground when the surface is not a hex color", () => {
    expect(hostIconColor(themeOn("rgb(250, 250, 250)"), "violet")).toBe("#a392d5");
  });
});

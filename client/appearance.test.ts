import type { PluginTheme } from "@getpaseo/plugin";
import { describe, expect, it } from "vitest";
import { hostIconColor, parseHexColor, swatchFill } from "./appearance";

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

describe("swatchFill", () => {
  it("leaves the Default swatch empty, like Paseo", () => {
    expect(swatchFill("none")).toBe("transparent");
  });

  it("fills a color swatch with Paseo's identity color", () => {
    expect(swatchFill("pink")).toBe("#b05c80");
  });
});

describe("a custom color", () => {
  it("draws the icon in the chosen color on either scheme", () => {
    expect(hostIconColor(themeOn("#fafafa"), "#12ab34")).toBe("#12ab34");
    expect(hostIconColor(themeOn("#18181b"), "#12ab34")).toBe("#12ab34");
  });

  it("fills the swatch with the chosen color", () => {
    expect(swatchFill("#12ab34")).toBe("#12ab34");
  });
});

describe("parseHexColor", () => {
  it.each([
    ["#B05C80", "#b05c80"],
    ["b05c80", "#b05c80"],
    ["  #b05c80 ", "#b05c80"],
  ])("accepts %j as %j", (text, color) => {
    expect(parseHexColor(text)).toBe(color);
  });

  it.each(["", "#b05c8", "#b05", "#b05c80ff", "pink", "#gggggg"])("rejects %j", (text) => {
    expect(parseHexColor(text)).toBeNull();
  });
});


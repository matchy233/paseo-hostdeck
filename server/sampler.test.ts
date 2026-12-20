import { describe, expect, it } from "vitest";
import { readLoadAverage } from "./sampler";

describe("readLoadAverage", () => {
  it("returns null on Windows, where load average has no meaning", () => {
    expect(readLoadAverage("win32", () => [1, 2, 3])).toBeNull();
  });

  it("returns the 1, 5 and 15 minute averages elsewhere", () => {
    expect(readLoadAverage("linux", () => [0.5, 0.25, 0.125])).toEqual([0.5, 0.25, 0.125]);
  });
});

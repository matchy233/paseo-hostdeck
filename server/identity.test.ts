import { describe, expect, it } from "vitest";
import { hostKey } from "./identity";

const desktop = { hostname: "desktop", platform: "win32", machineId: null };

describe("hostKey", () => {
  it("is the same for the same machine on every start", () => {
    expect(hostKey(desktop)).toBe(hostKey({ ...desktop }));
  });

  it("can go into a sidebar item id", () => {
    expect(`host-status-${hostKey(desktop)}`).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("tells Windows from WSL on the same computer", () => {
    expect(hostKey(desktop)).not.toBe(hostKey({ ...desktop, platform: "linux" }));
  });

  it("tells two WSL distros with the same hostname apart", () => {
    const ubuntu = { hostname: "desktop", platform: "linux", machineId: "aaa" };
    expect(hostKey(ubuntu)).not.toBe(hostKey({ ...ubuntu, machineId: "bbb" }));
  });
});

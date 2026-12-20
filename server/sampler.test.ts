import { describe, expect, it } from "vitest";
import { parseProcNetDev, readLoadAverage } from "./sampler";

describe("readLoadAverage", () => {
  it("returns null on Windows, where load average has no meaning", () => {
    expect(readLoadAverage("win32", () => [1, 2, 3])).toBeNull();
  });

  it("returns the 1, 5 and 15 minute averages elsewhere", () => {
    expect(readLoadAverage("linux", () => [0.5, 0.25, 0.125])).toEqual([0.5, 0.25, 0.125]);
  });
});

const PROC_NET_DEV = [
  "Inter-|   Receive                                                |  Transmit",
  " face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed",
  "    lo: 100 1 0 0 0 0 0 0 200 2 0 0 0 0 0 0",
  "  eth0: 1000 1 0 0 0 0 0 0 2000 2 0 0 0 0 0 0",
  "tailscale0: 300 1 0 0 0 0 0 0 400 2 0 0 0 0 0 0",
  "  wg0: 500 1 0 0 0 0 0 0 600 2 0 0 0 0 0 0",
  "  tun0: 700 1 0 0 0 0 0 0 800 2 0 0 0 0 0 0",
  "  tap0: 900 1 0 0 0 0 0 0 1000 2 0 0 0 0 0 0",
  " utun3: 1100 1 0 0 0 0 0 0 1200 2 0 0 0 0 0 0",
  "  zt0: 1300 1 0 0 0 0 0 0 1400 2 0 0 0 0 0 0",
  "docker0: 1500 1 0 0 0 0 0 0 1600 2 0 0 0 0 0 0",
  "veth1: 1700 1 0 0 0 0 0 0 1800 2 0 0 0 0 0 0",
  "br-abc: 1900 1 0 0 0 0 0 0 2000 2 0 0 0 0 0 0",
  "virbr0: 2100 1 0 0 0 0 0 0 2200 2 0 0 0 0 0 0",
  "  ens3: 7000 1 0 0 0 0 0 0 8000 2 0 0 0 0 0 0",
].join("\n");

describe("parseProcNetDev", () => {
  it("sums physical interfaces and skips loopback, virtual and tunnel interfaces", () => {
    expect(parseProcNetDev(PROC_NET_DEV)).toEqual({ rx: 8000, tx: 10000 });
  });
});

import { describe, expect, it } from "vitest";
import { parseNetstatInterfaces, parseProcNetDev, readLoadAverage } from "./sampler";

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

// Trimmed from `netstat -ibn` on a Mac mini running macOS 27.
const NETSTAT_IBN = [
  "Name       Mtu   Network       Address            Ipkts Ierrs     Ibytes    Opkts Oerrs     Obytes  Coll",
  "lo0        16384 <Link#1>                      52318861     0 63848056323 52318861     0 63848056323     0",
  "lo0        16384 127           127.0.0.1       52318861     - 63848056323 52318861     - 63848056323     -",
  "en0        1500  <Link#7>    c8:80:6d:58:bb:34        0     0          0        0     0          0     0",
  "en2        1500  <Link#11>   36:28:47:4c:a9:c0      100     0       4000      100     0       5000     0",
  "bridge0    1500  <Link#14>   36:28:47:4c:a9:c0      100     0       4000      100     0       5000     0",
  "utun0      1500  <Link#15>                            0     0          0        1     0         80     0",
  "en1        1500  <Link#17>   36:fb:1b:5c:a1:3a 17223549     0 12732561405 15088275     0 4180728304     0",
  "en1        1500  192.168.1     192.168.1.20    17223549     - 12732561405 15088275     - 4180728304     -",
  "utun4      1280  <Link#24>                      8410949     0 3476647863 12008251     0 2337895240     0",
].join("\n");

describe("parseNetstatInterfaces", () => {
  it("sums each physical interface once and skips loopback, tunnels and the Thunderbolt bridge", () => {
    expect(parseNetstatInterfaces(NETSTAT_IBN)).toEqual({ rx: 12732565405, tx: 4180733304 });
  });
});

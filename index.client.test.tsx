import type { PluginClientContext } from "@getpaseo/plugin/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import contribute from "./index.client";

vi.mock("./client/sidebar", () => ({ HostStatusItem: () => null }));
vi.mock("./client/settings", () => ({ AppearanceSettings: () => null }));

interface Rows {
  ids: string[];
  titles: string[];
}

function fakeClient(identity: () => Promise<{ key: string; hostname: string }>) {
  const rows: Rows = { ids: [], titles: [] };
  const client = {
    rpc: vi.fn(identity),
    addSettingsScreen: vi.fn(() => () => {}),
    addSidebarFooterItem: vi.fn(({ id, title }: { id: string; title: string }) => {
      rows.ids.push(id);
      rows.titles.push(title);
      return () => {
        const at = rows.ids.indexOf(id);
        rows.ids.splice(at, 1);
        rows.titles.splice(at, 1);
      };
    }),
  };
  return { client: client as unknown as PluginClientContext, rows, rpc: client.rpc };
}

const desktop = { key: "host-win-001", hostname: "desktop" };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("host status row", () => {
  it("gets its own row per host, named after the host", async () => {
    const { client, rows } = fakeClient(async () => desktop);
    contribute(client);
    await vi.advanceTimersByTimeAsync(0);
    expect(rows.ids).toEqual(["host-status-host-win-001"]);
    expect(rows.titles).toEqual(["Host status · desktop"]);
  });

  it("appears once a host that was still starting answers", async () => {
    let ready = false;
    const { client, rows } = fakeClient(async () => {
      if (!ready) throw new Error("not ready");
      return desktop;
    });
    contribute(client);
    await vi.advanceTimersByTimeAsync(0);
    expect(rows.ids).toEqual([]);
    ready = true;
    await vi.advanceTimersByTimeAsync(5000);
    expect(rows.ids).toEqual(["host-status-host-win-001"]);
  });

  it("is removed when the plugin unloads", async () => {
    const { client, rows } = fakeClient(async () => desktop);
    const unload = contribute(client);
    await vi.advanceTimersByTimeAsync(0);
    unload();
    expect(rows.ids).toEqual([]);
  });

  it("stops asking an unreachable host after the plugin unloads", async () => {
    const { client, rows, rpc } = fakeClient(async () => {
      throw new Error("unreachable");
    });
    const unload = contribute(client);
    await vi.advanceTimersByTimeAsync(0);
    unload();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rows.ids).toEqual([]);
  });

  it("never appears if the plugin unloads before the host answers", async () => {
    let answer: (value: typeof desktop) => void = () => {};
    const { client, rows } = fakeClient(() => new Promise((resolve) => (answer = resolve)));
    const unload = contribute(client);
    unload();
    answer(desktop);
    await vi.advanceTimersByTimeAsync(0);
    expect(rows.ids).toEqual([]);
  });
});

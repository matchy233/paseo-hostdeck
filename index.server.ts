// Modified from the original host-monitor plugin (paseo-kit) by Matchy, 2026. See NOTICE.
import type { PluginServerContext } from "@getpaseo/plugin/server";
import { readHostIdentity } from "./server/identity";
import { startSampler } from "./server/sampler";
import { appearanceSettings } from "./shared/appearance";
import { hostIdentityRpc } from "./shared/identity";
import { hostStatsRpc } from "./shared/stats";

export default function contribute(server: PluginServerContext) {
  server.registerSettings(appearanceSettings);
  const identity = readHostIdentity();
  server.handle(hostIdentityRpc, () => identity);
  const sampler = startSampler();
  server.handle(hostStatsRpc, () => sampler.read());
  return () => sampler.stop();
}

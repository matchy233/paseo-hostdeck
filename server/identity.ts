import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import os from "node:os";
import type { RpcOutput } from "@getpaseo/plugin";
import type { hostIdentityRpc } from "../shared/identity";

interface MachineFacts {
  hostname: string;
  platform: string;
  /** Linux only: WSL distros on one PC share the hostname but each has its own machine-id. */
  machineId: string | null;
}

export function hostKey({ hostname, platform, machineId }: MachineFacts): string {
  return createHash("sha256")
    .update(JSON.stringify([hostname, platform, machineId]))
    .digest("hex")
    .slice(0, 12);
}

function readMachineId(platform: string): string | null {
  if (platform !== "linux") return null;
  try {
    return readFileSync("/etc/machine-id", "utf8").trim() || null;
  } catch {
    return null;
  }
}

export function readHostIdentity(): RpcOutput<typeof hostIdentityRpc> {
  const hostname = os.hostname();
  const platform = process.platform;
  return { key: hostKey({ hostname, platform, machineId: readMachineId(platform) }), hostname };
}

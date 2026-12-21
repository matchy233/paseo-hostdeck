// Modified from the original host-monitor plugin (paseo-kit) by Matchy, 2026. See NOTICE.
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { AppearanceSettings } from "./client/settings";
import { HostStatusItem } from "./client/sidebar";
import { hostIdentityRpc } from "./shared/identity";

const IDENTITY_RETRY_MS = 5000;

/**
 * Paseo merges items with the same plugin and item id into one row drawn by a single host, so
 * each host registers under its own key and the rows stack.
 */
function addHostStatusItem(client: PluginClientContext): () => void {
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let remove: (() => void) | undefined;
  const attempt = () => {
    client.rpc(hostIdentityRpc, {}).then(
      ({ key, hostname }) => {
        if (stopped) return;
        remove = client.addSidebarFooterItem({
          id: `host-status-${key}`,
          title: `Host status · ${hostname}`,
          Component: HostStatusItem,
        });
      },
      () => {
        if (!stopped) retry = setTimeout(attempt, IDENTITY_RETRY_MS);
      },
    );
  };
  attempt();
  return () => {
    stopped = true;
    clearTimeout(retry);
    remove?.();
  };
}

export default function contribute(client: PluginClientContext) {
  const removeSettings = client.addSettingsScreen({
    id: "appearance",
    title: "Appearance",
    icon: "Palette",
    Component: AppearanceSettings,
  });
  const removeItem = addHostStatusItem(client);
  return () => {
    removeItem();
    removeSettings();
  };
}

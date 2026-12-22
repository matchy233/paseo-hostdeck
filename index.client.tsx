// Modified from the original host-monitor plugin (paseo-kit) by Matchy, 2026. See NOTICE.
import type { PluginClientContext, PluginSidebarItemProps } from "@getpaseo/plugin/client";
import { useEffect } from "react";
import { AppearanceSettings } from "./client/settings";
import { HostStatusItem } from "./client/sidebar";
import { hostIdentityRpc } from "./shared/identity";

const IDENTITY_RETRY_MS = 5000;

/**
 * Paseo merges items with the same plugin and item id into one row drawn by a single host, so
 * each host registers under its own key and the rows stack.
 * PluginClientContext has no host label during registration, so re-register once the item sees
 * host.label from Paseo (WSL distros share os.hostname() with their Windows host).
 */
function addHostStatusItem(client: PluginClientContext): () => void {
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let remove: (() => void) | undefined;
  let currentKey: string | undefined;
  let currentLabel: string | undefined;

  const register = (key: string, label: string) => {
    currentKey = key;
    currentLabel = label;
    remove?.();
    remove = client.addSidebarFooterItem({
      id: `host-status-${key}`,
      title: `Host status · ${label}`,
      Component: Row,
    });
  };

  function Row(props: PluginSidebarItemProps) {
    const label = props.host.label;
    useEffect(() => {
      if (stopped || !currentKey || !label || label === currentLabel) return;
      register(currentKey, label);
    }, [label]);
    return <HostStatusItem {...props} />;
  }

  const attempt = () => {
    client.rpc(hostIdentityRpc, {}).then(
      ({ key, hostname }) => {
        if (stopped) return;
        register(key, hostname);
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

# host-monitor

CPU, memory, disk and network usage of the daemon host in the sidebar footer.
Install it on several hosts and each one gets its own row, marked with a host
icon you pick in the plugin's settings.

See [OVERVIEW.md](OVERVIEW.md) for what it shows, how it works and its limits.

This is a standalone fork of the `host-monitor` plugin from
[a31521424/paseo-kit](https://github.com/a31521424/paseo-kit).

## Install

```bash
paseo plugin install github:matchy233/paseo-host-monitor
```

Or from a local clone:

```bash
git clone https://github.com/matchy233/paseo-host-monitor.git
cd paseo-host-monitor
pnpm install
paseo plugin install "$PWD"
```

Run the install on each host you want to see in the sidebar.

Requires Paseo 0.11.1 or later with plugins enabled on the daemon.

## Develop

```bash
pnpm install
pnpm typecheck
pnpm test
paseo plugin reload host-monitor
paseo plugin logs host-monitor
```

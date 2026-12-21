<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/lockup-horizontal-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logo/lockup-horizontal-light.svg">
    <img src="assets/logo/lockup-horizontal-light.svg" width="320" alt="Hostdeck">
  </picture>
</p>

<p align="center">
  Multi-host CPU, memory, disk, and network telemetry in <a href="https://paseo.sh">Paseo</a>'s sidebar footer
</p>

<p align="center">
  <a href="#metrics--platforms">Metrics &amp; platforms</a>
  ·
  <a href="#install">Install</a>
  ·
  <a href="#settings">Settings</a>
  ·
  <a href="#data-access--limits">Data access</a>
  ·
  <a href="#development">Development</a>
  ·
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Paseo-%E2%89%A5%200.11.1-8739ef?style=flat-square" alt="Paseo 0.11.1 or later">
  <img src="https://img.shields.io/badge/platforms-Linux%20%7C%20macOS%20%7C%20Windows-3a3452?style=flat-square" alt="Linux, macOS, and Windows">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-299f51?style=flat-square" alt="Apache-2.0 license"></a>
</p>

> **Note:** Hostdeck is a standalone fork of the `host-monitor` plugin from [a31521424/paseo-kit](https://github.com/a31521424/paseo-kit) (copyright banbxio), maintained here because the upstream plugin is no longer being updated. It uses its own plugin ID (`hostdeck`) and does not share settings with upstream `host-monitor`.

<p align="center">
  Install on every Paseo daemon host you want to watch —<br>
  each host stacks its own compact status row in the sidebar footer,<br>
  marked with a custom host icon and color, with a 3-minute history popover.
</p>

<p align="center">
  <img src="assets/screenshot.png" width="440" alt="Hostdeck sidebar footer row and 3-minute metric history popover">
</p>

## Metrics & platforms

| Platform | CPU & Memory | Disks | Network |
| --- | --- | --- | --- |
| **Linux / WSL** | `/proc/stat` (steal counts as busy, I/O wait as idle) and `/proc/meminfo` (available memory, excluding page cache) | Block-backed mounts in `/proc/mounts` + ZFS; excludes network, memory, and snap mounts | Physical interfaces; excludes loopback, `veth`, Docker, bridges, Tailscale, WireGuard, `tun`/`tap`, ZeroTier |
| **macOS** | Host CPU and `vm_stat` Memory Used (app, wired, compressed); RAM color follows kernel memory pressure (`kern.memorystatus_vm_pressure_level`) | APFS container of the root volume | Physical `<Link#n>` interfaces via `netstat -ibn`; excludes loopback, `bridge*`, virtual, and tunnel interfaces |
| **Windows** | Host CPU and memory (load average omitted) | Partition-backed drive letters via PowerShell CIM (excludes mapped & virtual drives) | Physical adapters via `typeperf` (excludes Hyper-V virtual adapters; requires English counters) |

Host metrics sample every **2 seconds** and disks every **30 seconds**, keeping ~3 minutes of history in memory. Percentages below 10% display one decimal place, sizes use binary units (`KiB`, `MiB`, `GiB`), and meters turn yellow above 70% and red above 90% (on macOS, RAM color follows kernel memory pressure instead). On narrow sidebars, network rates drop first, then disk.

## Install

Requires Paseo **0.11.1** or later with plugins enabled on the daemon (**Settings → Plugins**). Run the install on each host you want to see in the sidebar.

```bash
paseo plugin install npm:paseo-hostdeck
```

Or install from GitHub or a local clone:

```bash
paseo plugin install github:matchy233/paseo-hostdeck
```

```bash
git clone https://github.com/matchy233/paseo-hostdeck.git
cd paseo-hostdeck
pnpm install
paseo plugin install "$PWD"
```

Reload, inspect logs, or remove the plugin using its plugin ID (`hostdeck`):

```bash
paseo plugin reload hostdeck
paseo plugin logs hostdeck
paseo plugin remove hostdeck
```

## Settings

- **Appearance** (**Settings → Plugins → Hostdeck → Appearance**): Choose a host icon and color (from Paseo's preset palette or a custom 6-digit hex color) for each daemon host. Settings are stored per host; hosts without a chosen icon show a plain server icon.
- **Footer & popover**: Hover any stacked host row to see the host name, or click the row to open a popover with 3-minute sparklines, per-disk breakdown, uptime, and (on Unix) load average.

## Data access & limits

- **Local system counters only**: Reads local host telemetry only (`/proc/*` and `/etc/machine-id` on Linux; `vm_stat` and `sysctl` on macOS; one persistent `typeperf` process and a 30-second CIM query on Windows).
- **No external network requests**: Host names and metrics are shared only with connected Paseo clients over Paseo RPC. History stays in memory and resets on plugin reload or daemon restart.
- **WSL & multi-host identity**: On Linux, `/etc/machine-id` is read once at startup and exposed to clients only as a short hash so WSL distributions sharing a hostname still stack on separate rows.

See [OVERVIEW.md](OVERVIEW.md) ([中文说明](OVERVIEW.zh-CN.md)) for the full metric definitions, platform behavior, and limits.

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
```

To develop against a local daemon:

```bash
paseo plugin install "$PWD"
paseo plugin reload hostdeck
paseo plugin logs hostdeck
```

## License

Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). Hostdeck is a standalone fork of the `host-monitor` plugin from [a31521424/paseo-kit](https://github.com/a31521424/paseo-kit) (copyright banbxio), maintained because the upstream plugin is no longer updated.

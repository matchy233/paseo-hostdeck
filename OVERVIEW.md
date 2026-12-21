# Hostdeck

> Hostdeck is a standalone fork of the `host-monitor` plugin from `a31521424/paseo-kit`, maintained here because the upstream plugin is no longer updated.

Hostdeck displays live CPU, memory, disk, and network usage of each Paseo daemon host as a compact row in Paseo's sidebar footer. Install it on multiple hosts and each machine stacks its own line, marked with a per-host icon and color, with a popover showing ~3 minutes of metric history.

## How it works

Each host with the plugin installed registers its own sidebar footer row so connected machines stack cleanly in the footer. Hovering a row shows the host name above it, and clicking the row opens a popover with ~3 minutes of sparkline history for each metric, per-disk usage, uptime, and (on Unix) load average.

Each row follows Paseo's compact footer style: a host icon followed by icons and percentages for CPU, RAM, and total local disk (with inline meters when the sidebar is wide enough), plus received and sent network rates side by side under one icon. On narrow sidebars, network rates drop first, then disk.

- **Sampling & history**: Host metrics sample every **2 seconds** and disks every **30 seconds**, retaining ~3 minutes of history in memory. History resets when the plugin reloads or the daemon restarts.
- **Formatting & thresholds**: Percentages below 10 show one decimal place (for example, `0.4%`), and sizes use binary units (`KiB`, `MiB`, `GiB`). Meters and history charts use the theme's accent color; meters and values turn yellow above 70% and red above 90% (on macOS, RAM color follows kernel memory pressure instead).

## Metric definitions by platform

- **Linux / WSL**:
  - **CPU**: Read from `/proc/stat`. I/O wait counts as idle; steal time (lost by a VPS to its hypervisor) counts as busy.
  - **Memory**: Uses the available-memory figure from `/proc/meminfo`, so page cache is not counted as used.
  - **Disks**: Filesystems in `/proc/mounts` backed by a block device (plus ZFS), counting each device once and excluding network mounts, memory-backed filesystems, and read-only images such as snap packages. Percentages follow `df` (space reserved for root counts as neither used nor free).
  - **Network**: Sums all interfaces except loopback, common virtual interfaces, and tunnels (`veth`, `docker`, `br-`, `bridge`, `virbr`, `tailscale`, `wg`, `tun`/`tap`, `utun`, `zt`). Rates are measured from the host's side: received arrives at the host and sent leaves it.
- **macOS**:
  - **Memory**: Matches Activity Monitor's Memory Used (app memory, wired memory, and compressor) from `/usr/bin/vm_stat`. Cached files are excluded from used memory and shown on a separate line in the popover. Because macOS commonly runs at high utilization without shortage, RAM color follows kernel memory pressure (`kern.memorystatus_vm_pressure_level`: yellow at warning, red at critical) rather than percentage alone.
  - **Disk**: Reports the APFS container of the root volume (covering system, data, VM, and other volumes in the container, labeled accordingly in the popover).
  - **Network**: Sums physical `<Link#n>` interface byte counters from `/usr/sbin/netstat -ibn`, excluding loopback, `bridge*` (such as Thunderbolt `bridge0`), virtual, and tunnel interfaces.
- **Windows**:
  - **Disks**: Drive letters sitting on a disk partition, queried through PowerShell CIM every 30 seconds; mapped network drives and virtual drives (such as Google Drive) are excluded.
  - **Network**: Read from Network Interface performance counters via `typeperf`, covering physical adapters and excluding Hyper-V virtual adapters (such as WSL's).

## Setup and requirements

- **Paseo**: Requires Paseo `>= 0.11.1` with plugins enabled on the daemon (`Settings > Plugins`). Install the plugin on every host you want to see in the sidebar.
- **Appearance (`Settings > Plugins > Hostdeck > Appearance`)**: Plugins cannot read Paseo's built-in host icon and color directly, so Hostdeck stores its own per-host appearance setting. Pick an icon and color from Paseo's preset palette, or choose **Custom** and enter a 6-digit hex color (`#rrggbb`). Until configured, a host displays a plain server icon.
- **Plugin ID**: Uses `hostdeck` (independent from upstream `host-monitor`, so settings are not shared with it).

## Data access, network requests, and limitations

- **Local system counters & subprocesses (read-only)**:
  - **Linux**: Reads `/proc/stat`, `/proc/meminfo`, `/proc/net/dev`, and `/proc/mounts`. Reads `/etc/machine-id` once at startup so WSL distributions sharing a hostname get separate rows; the raw ID stays on the host and clients receive only a short hash.
  - **macOS**: Runs `/usr/bin/vm_stat`, `/usr/sbin/sysctl -n kern.memorystatus_vm_pressure_level`, and `/usr/sbin/netstat -ibn` every 2 seconds.
  - **Windows**: Keeps one `typeperf` process running for 2-second network counters and runs a PowerShell CIM query every 30 seconds to list local drives.
- **Local data written**: Stores only host-scoped Paseo plugin settings (`appearance`: icon, color choice, custom hex color). Metric history is kept strictly in memory.
- **No external network requests**: Host names and statistics are served only to Paseo clients connected to the daemon (including remote clients); the plugin contacts no external service.
- **Limitations**:
  - On Windows systems whose display language is not English, `typeperf` network performance counters may not be found, in which case network speed is omitted.
  - Multi-disk breakdowns are available on Linux and Windows; macOS reports the root APFS container and other systems report only the root disk.
  - Load average is Unix-only and omitted on Windows.

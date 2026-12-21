# Hostdeck

> Hostdeck 是 `a31521424/paseo-kit` 中 `host-monitor` 插件的独立 fork，因上游不再更新而在此继续维护。

Hostdeck 在 Paseo 侧边栏底部以紧凑的单行实时展示每台 Paseo daemon 主机的 CPU、内存、磁盘与网络用量。在多台主机上安装后，每台机器会自动堆叠出独立一行，并附带各主机自定义的图标与颜色，点击可展开查看近 3 分钟的趋势历史。

## 工作方式

每台安装了本插件的 daemon 主机都会在侧边栏底部注册各自的状态行，多台主机自动纵向堆叠。鼠标悬停在某一行上时会在上方显示主机名；点击该行会打开弹层，展示各项指标近 3 分钟的折线历史、各本地磁盘用量、运行时长，以及 Unix 系统的负载均值（load average）。

每一行的排布延续 Paseo 底部用量条的风格：先是主机图标，随后依次展示 CPU、内存和本地磁盘总用量的图标与百分比（侧边栏足够宽时附带小型进度条），最后在同一图标下并排显示接收与发送网速。侧边栏较窄时优先隐藏网速，其次隐藏磁盘。

- **采样与历史**：主机指标每 **2 秒**采样一次，磁盘每 **30 秒**采样一次，内存中保留约 3 分钟历史。插件重载或 daemon 重启后历史会清空。
- **格式与阈值**：低于 10% 的百分比保留一位小数（如 `0.4%`），容量采用二进制单位（`KiB`、`MiB`、`GiB`）。进度条与历史折线默认跟随主题强调色，超过 70% 变黄、超过 90% 变红（macOS 下的内存颜色改按内核内存压力等级着色）。

## 各平台指标口径

- **Linux / WSL**：
  - **CPU**：读取 `/proc/stat`。I/O wait 计为空闲，虚拟化宿主机抢占的 steal time 计为忙碌。
  - **内存**：采用 `/proc/meminfo` 中的可用内存（available memory），不把 page cache 计入已用内存。
  - **磁盘**：读取 `/proc/mounts` 中由块设备支撑的文件系统（含 ZFS），同一设备只计一次，排除网络挂载、内存文件系统及 snap 等只读镜像。百分比口径与 `df` 一致（预留给 root 的空间既不计入已用也不计入可用）。
  - **网络**：汇总除回环、常见虚拟接口和隧道（`veth`、`docker`、`br-`、`bridge`、`virbr`、`tailscale`、`wg`、`tun`/`tap`、`utun`、`zt`）外的全部网卡。速率按主机视角计量：流入主机计为接收，流出主机计为发送。
- **macOS**：
  - **内存**：通过 `/usr/bin/vm_stat` 按活动监视器的“已使用内存”口径计算（App 内存、联动内存与被压缩内存），已缓存文件不计入已用并在弹层中单独列出。由于 macOS 高占比未必意味着内存吃紧，内存颜色改按内核内存压力（`kern.memorystatus_vm_pressure_level`：warning 变黄、critical 变红）决定，而非仅看百分比。
  - **磁盘**：统计根卷所在的 APFS 容器整体用量（包含系统卷、数据卷、VM 等容器内全部卷，并在弹层中对应标注）。
  - **网络**：通过 `/usr/sbin/netstat -ibn` 汇总物理 `<Link#n>` 接口字节计数，排除回环、`bridge*`（如雷雳 `bridge0`）、虚拟接口与隧道接口。
- **Windows**：
  - **磁盘**：每 30 秒通过 PowerShell CIM 查询落在磁盘分区上的盘符，排除映射网络驱动器及 Google Drive 等虚拟盘。
  - **网络**：通过常驻 `typeperf` 进程读取物理网卡的 Network Interface 性能计数器，排除 WSL 等 Hyper-V 虚拟适配器。

## 配置与环境要求

- **Paseo 版本**：需要 Paseo `>= 0.11.1` 并在 daemon 上开启插件功能（`Settings > Plugins`）。需要在每一台希望显示在侧边栏里的主机上分别安装。
- **外观设置（`Settings > Plugins > Hostdeck > Appearance`）**：由于插件无法直接读取 Paseo 自身的主机图标与颜色设置，Hostdeck 为每台主机单独保存外观配置。可以从 Paseo 预设的图标与色板中选择，或选择 **Custom** 输入 6 位十六进制色值（`#rrggbb`）；未配置的主机默认显示普通服务器图标。
- **插件 ID**：使用独立 ID `hostdeck`（不与上游 `host-monitor` 共享配置）。

## 数据访问、网络请求与限制

- **本机系统计数与子进程（只读）**：
  - **Linux**：读取 `/proc/stat`、`/proc/meminfo`、`/proc/net/dev` 与 `/proc/mounts`；启动时读取一次 `/etc/machine-id`，让共享主机名的多个 WSL 发行版也能各自独立成行（原始 ID 仅留在主机本地，客户端只收到短哈希）。
  - **macOS**：每 2 秒执行 `/usr/bin/vm_stat`、`/usr/sbin/sysctl -n kern.memorystatus_vm_pressure_level` 与 `/usr/sbin/netstat -ibn`。
  - **Windows**：保持一个 `typeperf` 进程每 2 秒输出网卡计数器，并每 30 秒执行一次 PowerShell CIM 查询以列出本地磁盘。
- **本机写入数据**：仅保存宿主级的 Paseo 插件设置（`appearance`：图标、预设颜色、自定义十六进制颜色）。监控历史仅存于内存，不写盘。
- **无外部网络请求**：主机名与统计指标只通过 Paseo RPC 提供给连接到该 daemon 的 Paseo 客户端（含远程客户端），插件不联系任何外部服务。
- **已知限制**：
  - Windows 系统显示语言非英文时，可能无法匹配 `typeperf` 英文性能计数器名称，此时将不显示网速。
  - 分盘明细支持 Linux 与 Windows；macOS 展示根 APFS 容器，其他系统仅展示根磁盘。
  - 负载均值（load average）仅限 Unix 系统，Windows 弹层中不显示。

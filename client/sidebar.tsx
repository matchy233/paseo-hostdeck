// Modified from the original host-monitor plugin (paseo-kit) by Matchy, 2026. See NOTICE.
import type { PluginTheme, RpcOutput } from "@getpaseo/plugin";
import { useSettings, type PluginPopoverProps, type PluginSidebarItemProps } from "@getpaseo/plugin/client";
import { Icon } from "@getpaseo/plugin/client/react-native";
import { useCallback, useState } from "react";
import {
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
  type PointerEvent,
  type PressableStateCallbackType,
} from "react-native";
import { appearanceSettings, hostPaint } from "../shared/appearance";
import type { hostStatsRpc } from "../shared/stats";
import { HOST_ICON_GLYPHS, hostIconColor, rowHoverFill, rowPressedFill } from "./appearance";
import { formatBytes, formatCompactRate, formatPercent, formatRate, formatUptime } from "./format";
import {
  Meter,
  Sparkline,
  diskPercent,
  loadColor,
  memoryPercent,
  memorySeverity,
  percentSeverity,
  scaleToPeak,
  severityColor,
  sumDisks,
  useHostStats,
  type Severity,
} from "./stats";

// Geometry follows the built-in usage summary in the same footer.
const ICON_SIZE = 14;
const FONT_SIZE = 12;
const ICON_GAP = 6;
const HOST_GAP = 6;
const COMPACT_HOST_GAP = 4;
const METRIC_GAP = 10;
const TIGHT_METRIC_GAP = 3;
const COMPACT_METRIC_GAP = 2;
const MIN_METER_WIDTH = 16;
const METER_GAP = 4;
const METER_HEIGHT = 6;
// Between the received and sent numbers that share one icon.
const PAIR_SEPARATOR = "/";
const PAIR_SEPARATOR_WIDTH = 8;
// Narrow enough that wide sidebars have horizontal slack for the card to follow the pointer.
const CARD_MAX_WIDTH = 280;

type HostStats = RpcOutput<typeof hostStatsRpc>;

type MetricKey = "cpu" | "memory" | "disk" | "network";

type LineMode = "metered" | "fixed" | "compact";

/** Which metrics fit, and how their values are laid out. */
interface LineLayout {
  shown: readonly Metric[];
  mode: LineMode;
}

interface SlotWidths {
  percent: number;
  rate: number;
}

interface Metric {
  key: MetricKey;
  icon: string;
  /** One number, or two (host received and sent) sharing the icon. */
  texts: readonly string[];
  percent?: number;
  /** Sets the color of a metric with a percent. */
  severity?: Severity;
}

function metricsOf(stats: HostStats): Metric[] {
  const { current, memory, network, disks } = stats;
  const ram = memoryPercent(memory);
  const metrics: Metric[] = [
    {
      key: "cpu",
      icon: "Cpu",
      texts: [formatPercent(current.cpuPercent)],
      percent: current.cpuPercent,
      severity: percentSeverity(current.cpuPercent),
    },
    {
      key: "memory",
      icon: "MemoryStick",
      texts: [formatPercent(ram)],
      percent: ram,
      severity: memorySeverity(memory),
    },
  ];
  if (disks.length > 0) {
    const { percent } = sumDisks(disks);
    metrics.push({
      key: "disk",
      icon: "HardDrive",
      texts: [formatPercent(percent)],
      percent,
      severity: percentSeverity(percent),
    });
  }
  if (network) {
    metrics.push({
      key: "network",
      icon: "ArrowDownUp",
      texts: [formatCompactRate(current.rxBytesPerSec), formatCompactRate(current.txBytesPerSec)],
    });
  }
  return metrics;
}

// Network drops on narrow sidebars; CPU, RAM, and disk stay.
const PERCENT_TEMPLATE = "100%";
const RATE_TEMPLATES = ["888K", "8.8M"];
// Used until the templates are measured.
const ESTIMATED_SLOT_WIDTH = FONT_SIZE * 2.6;
const TEXT_GAP = 4;
const TIGHT_TEXT_GAP = 2;
const COMPACT_TEXT_GAP = 1;

function slotWidthFor(key: MetricKey, slots: SlotWidths): number {
  return key === "network" ? slots.rate : slots.percent;
}

function MetricLine({
  theme,
  layout,
  slots,
  highlighted,
}: {
  theme: PluginTheme;
  layout: LineLayout;
  slots: SlotWidths;
  highlighted: boolean;
}) {
  const meteredMode = layout.mode === "metered";
  const compactMode = layout.mode === "compact";
  const metricGap = meteredMode ? METRIC_GAP : compactMode ? COMPACT_METRIC_GAP : TIGHT_METRIC_GAP;
  const textGap = meteredMode ? TEXT_GAP : compactMode ? COMPACT_TEXT_GAP : TIGHT_TEXT_GAP;
  const iconColor = highlighted ? theme.colors.foreground : theme.colors.foregroundMuted;
  return layout.shown.map((metric, index) => {
    const metered = meteredMode && metric.percent !== undefined;
    const slotWidth = slotWidthFor(metric.key, slots);
    const valueColor =
      metric.severity !== undefined && metric.severity !== "normal"
        ? severityColor(theme, metric.severity)
        : theme.colors.foreground;
    const textStyle = { color: valueColor, fontSize: FONT_SIZE, fontVariant: ["tabular-nums" as const] };
    const [first, second] = metric.texts;
    return (
      <View
        key={metric.key}
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginLeft: index === 0 ? 0 : metricGap,
          // Meter slots share the leftover width, so the line fills the row.
          flexGrow: metered ? 1 : 0,
          flexShrink: metered ? 1 : 0,
        }}
      >
        <Icon name={metric.icon} size={ICON_SIZE} color={iconColor} />
        {metered ? (
          <Meter
            theme={theme}
            percent={metric.percent ?? 0}
            severity={metric.severity}
            height={METER_HEIGHT}
            style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: MIN_METER_WIDTH, marginLeft: ICON_GAP }}
          />
        ) : null}
        {/* Fixed slots prevent digit jitter when room permits; compact mode hugs text so
            CPU/RAM/disk always fit at the minimum sidebar width. */}
        <Text
          numberOfLines={1}
          style={[
            textStyle,
            compactMode
              ? { marginLeft: textGap }
              : { width: slotWidth, marginLeft: metered ? METER_GAP : textGap, textAlign: "right" },
          ]}
        >
          {first}
        </Text>
        {second !== undefined ? (
          <>
            <Text
              style={{
                width: PAIR_SEPARATOR_WIDTH,
                textAlign: "center",
                color: iconColor,
                fontSize: FONT_SIZE,
              }}
            >
              {PAIR_SEPARATOR}
            </Text>
            <Text
              numberOfLines={1}
              style={[textStyle, compactMode ? undefined : { width: slotWidth, textAlign: "left" }]}
            >
              {second}
            </Text>
          </>
        ) : null}
      </View>
    );
  });
}

/** Width of a line using fixed slots and the given gaps; depends only on templates, never on values. */
function lineWidth(metrics: readonly Metric[], slots: SlotWidths, metricGap: number, textGap: number): number {
  let width = Math.max(metrics.length - 1, 0) * metricGap;
  for (const { key, texts } of metrics) {
    const slotWidth = slotWidthFor(key, slots);
    width += ICON_SIZE + textGap + texts.length * slotWidth + (texts.length - 1) * PAIR_SEPARATOR_WIDTH;
  }
  return width;
}

/** Meters when everything fits, else fixed plain numbers; drop network before tightening to compact. */
function chooseLayout(available: number | null, metrics: readonly Metric[], slots: SlotWidths): LineLayout {
  if (available === null) return { shown: metrics, mode: "fixed" };
  const candidates = [metrics, metrics.filter((m) => m.key !== "network")];
  for (const [index, shown] of candidates.entries()) {
    const meteredBase = lineWidth(shown, slots, METRIC_GAP, TEXT_GAP);
    const meterCount = shown.filter((m) => m.percent !== undefined).length;
    if (meteredBase + meterCount * (ICON_GAP + MIN_METER_WIDTH + METER_GAP - TEXT_GAP) <= available) {
      return { shown, mode: "metered" };
    }
    const plain = lineWidth(shown, slots, TIGHT_METRIC_GAP, TIGHT_TEXT_GAP);
    if (plain <= available) return { shown, mode: "fixed" };
    if (index === candidates.length - 1) return { shown, mode: "compact" };
  }
  return { shown: candidates[candidates.length - 1], mode: "compact" };
}

function triggerStyle(theme: PluginTheme, active: boolean) {
  return ({ hovered, pressed }: PressableStateCallbackType & { hovered?: boolean }) => ({
    width: "100%" as const,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    minHeight: 28,
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: 8,
    cursor: "pointer" as const,
    backgroundColor: pressed ? rowPressedFill(theme) : hovered || active ? rowHoverFill(theme) : undefined,
  });
}

function describe(stats: HostStats): string {
  const { current, memory, network, disks } = stats;
  const parts = [
    `CPU ${formatPercent(current.cpuPercent)}`,
    `memory ${formatPercent(memoryPercent(memory))}`,
  ];
  if (memory.pressure) parts.push(`memory pressure ${memory.pressure}`);
  if (disks.length > 0) parts.push(`disk ${formatPercent(sumDisks(disks).percent)}`);
  if (network) {
    parts.push(
      `host received ${formatRate(current.rxBytesPerSec)}`,
      `host sent ${formatRate(current.txBytesPerSec)}`,
    );
  }
  return `Host status: ${parts.join(", ")}`;
}

function layoutWidth(event: LayoutChangeEvent): number {
  return event.nativeEvent.layout.width;
}

function HostGlyph({ theme, compact }: { theme: PluginTheme; compact: boolean }) {
  const settings = useSettings(appearanceSettings);
  const icon = settings.status === "ready" ? settings.values.icon : "server";
  const paint = settings.status === "ready" ? hostPaint(settings.values) : "none";
  return (
    <View style={{ marginRight: compact ? COMPACT_HOST_GAP : HOST_GAP }}>
      <Icon name={HOST_ICON_GLYPHS[icon]} size={ICON_SIZE} color={hostIconColor(theme, paint)} />
    </View>
  );
}

function pointerOffsetX(event: PointerEvent): number | null {
  const target = event.currentTarget;
  if (
    target !== null &&
    typeof target === "object" &&
    "getBoundingClientRect" in target &&
    typeof target.getBoundingClientRect === "function"
  ) {
    const rect: { left: number } = target.getBoundingClientRect();
    return event.nativeEvent.clientX - rect.left;
  }
  return null;
}

function cardBounds(rowWidth: number, cursorX: number | null): { width: number; left: number } {
  const width = Math.min(rowWidth, CARD_MAX_WIDTH);
  if (cursorX === null || width >= rowWidth) return { width, left: 0 };
  return { width, left: Math.min(Math.max(cursorX - width / 2, 0), rowWidth - width) };
}

type CardState = "closed" | "pinned" | "dismissed";

export function HostStatusItem({ theme, host, layout, openPopover }: PluginSidebarItemProps) {
  const { data } = useHostStats();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [cardState, setCardState] = useState<CardState>("closed");
  const [rowWidth, setRowWidth] = useState<number | null>(null);
  const [pointerX, setPointerX] = useState<number | null>(null);
  const [available, setAvailable] = useState<number | null>(null);
  const [measuredPercentSlot, setMeasuredPercentSlot] = useState<number | null>(null);
  const [measuredRateSlot, setMeasuredRateSlot] = useState<number | null>(null);
  const onRowLayout = useCallback((e: LayoutChangeEvent) => setRowWidth(layoutWidth(e)), []);
  const onAvailable = useCallback((e: LayoutChangeEvent) => setAvailable(layoutWidth(e)), []);
  const onPercentTemplate = useCallback((e: LayoutChangeEvent) => {
    const width = Math.ceil(layoutWidth(e));
    setMeasuredPercentSlot((current) => Math.max(current ?? 0, width));
  }, []);
  const onRateTemplate = useCallback((e: LayoutChangeEvent) => {
    const width = Math.ceil(layoutWidth(e));
    setMeasuredRateSlot((current) => Math.max(current ?? 0, width));
  }, []);
  const updatePointerX = useCallback(
    (e: PointerEvent) => {
      if (cardState === "pinned") return;
      const offset = pointerOffsetX(e);
      if (offset !== null) setPointerX(offset);
    },
    [cardState],
  );

  // Like the built-in usage summary: nothing until there is something to show.
  if (!data) return null;
  const metrics = metricsOf(data);
  const slots: SlotWidths = {
    percent: measuredPercentSlot ?? ESTIMATED_SLOT_WIDTH,
    rate: measuredRateSlot ?? ESTIMATED_SLOT_WIDTH,
  };
  const lineLayout = chooseLayout(available, metrics, slots);
  const highlighted = hovered || focused || cardState === "pinned";
  const cardOpen =
    !layout.compact && (cardState === "pinned" || (cardState === "closed" && (hovered || focused)));
  const cardPosition = rowWidth !== null ? cardBounds(rowWidth, pointerX) : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${host.label}. ${describe(data)}`}
      accessibilityState={layout.compact ? undefined : { expanded: cardOpen }}
      onLayout={onRowLayout}
      onPress={
        layout.compact
          ? () => openPopover(HostPopover)
          : () => setCardState((state) => (state === "pinned" ? "dismissed" : "pinned"))
      }
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => {
        setHovered(false);
        setCardState((state) => (state === "dismissed" ? "closed" : state));
      }}
      onPointerEnter={updatePointerX}
      onPointerMove={updatePointerX}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        setCardState("closed");
      }}
      style={triggerStyle(theme, highlighted)}
    >
      <HostGlyph theme={theme} compact={lineLayout.mode === "compact"} />
      <View
        style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", overflow: "hidden" }}
        onLayout={onAvailable}
      >
        <MetricLine theme={theme} layout={lineLayout} slots={slots} highlighted={highlighted} />
        {/* Off-screen templates fix the slot widths once, independent of live values. This view's
            overflow clips them, so it must stay their parent. */}
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ position: "absolute", top: 0, left: 0, width: 10_000, opacity: 0 }}
        >
          <Text
            onLayout={onPercentTemplate}
            style={{ alignSelf: "flex-start", fontSize: FONT_SIZE, fontVariant: ["tabular-nums"] }}
          >
            {PERCENT_TEMPLATE}
          </Text>
          {RATE_TEMPLATES.map((template) => (
            <Text
              key={template}
              onLayout={onRateTemplate}
              style={{ alignSelf: "flex-start", fontSize: FONT_SIZE, fontVariant: ["tabular-nums"] }}
            >
              {template}
            </Text>
          ))}
        </View>
      </View>
      {cardOpen ? <HostCard theme={theme} title={host.label} position={cardPosition} /> : null}
    </Pressable>
  );
}

interface PreviewRowProps {
  theme: PluginTheme;
  icon: string;
  label: string;
  /** Muted text after the label, on the same line. */
  summary?: string;
  value: string;
  color: string;
  values: readonly number[];
  /** A muted line under the label. */
  detail?: string;
}

function MetricLabel({ theme, label, summary }: { theme: PluginTheme; label: string; summary?: string }) {
  return (
    <Text style={{ flex: 1, minWidth: 0, flexShrink: 1, color: theme.colors.foreground, fontSize: FONT_SIZE }}>
      {label}
      {summary ? <Text style={{ color: theme.colors.foregroundMuted }}> · {summary}</Text> : null}
    </Text>
  );
}

function PreviewRow({ theme, icon, label, summary, value, color, values, detail }: PreviewRowProps) {
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: ICON_GAP }}>
        <View style={{ marginTop: 1 }}>
          <Icon name={icon} size={ICON_SIZE} color={theme.colors.foregroundMuted} />
        </View>
        <MetricLabel theme={theme} label={label} summary={summary} />
        <Text
          style={{ flexShrink: 0, color: theme.colors.foreground, fontSize: FONT_SIZE, fontVariant: ["tabular-nums"] }}
        >
          {value}
        </Text>
      </View>
      {detail ? <Caption theme={theme} text={detail} /> : null}
      <Sparkline values={values} color={color} height={18} />
    </View>
  );
}

function Caption({ theme, text }: { theme: PluginTheme; text: string }) {
  return (
    <Text
      style={{ paddingLeft: ICON_SIZE + ICON_GAP, color: theme.colors.foregroundMuted, fontSize: FONT_SIZE - 1 }}
    >
      {text}
    </Text>
  );
}

/** macOS: what the RAM figure leaves out, and the pressure that colors it. */
function memoryDetail(memory: HostStats["memory"]): string | undefined {
  const parts: string[] = [];
  if (memory.cachedBytes !== null) parts.push(`Cached files ${formatBytes(memory.cachedBytes)}`);
  if (memory.pressure !== null) parts.push(`pressure ${memory.pressure}`);
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function DiskSection({ theme, disks }: { theme: PluginTheme; disks: HostStats["disks"] }) {
  const total = sumDisks(disks);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: ICON_GAP }}>
        <View style={{ marginTop: 1 }}>
          <Icon name="HardDrive" size={ICON_SIZE} color={theme.colors.foregroundMuted} />
        </View>
        <MetricLabel
          theme={theme}
          label="Disk"
          summary={`${formatBytes(total.usedBytes)} / ${formatBytes(total.totalBytes)}`}
        />
        <Text
          style={{ flexShrink: 0, color: theme.colors.foreground, fontSize: FONT_SIZE, fontVariant: ["tabular-nums"] }}
        >
          {formatPercent(total.percent)}
        </Text>
      </View>
      {/* statfs on an APFS volume counts every volume sharing its container, so say so: Finder and
          other tools often show the data volume alone. */}
      {disks.some((disk) => disk.fsType === "apfs") ? (
        <Caption theme={theme} text="APFS container: all volumes sharing it" />
      ) : null}
      {/* A single disk is the total itself: its meter, not a repeat of the same numbers. */}
      {disks.length === 1 ? <Meter theme={theme} percent={total.percent} height={METER_HEIGHT - 2} /> : null}
      {disks.length > 1 ? disks.map((disk) => {
        const percent = diskPercent(disk);
        return (
          <View key={disk.mount} style={{ gap: 3 }}>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                columnGap: ICON_GAP,
                rowGap: 1,
              }}
            >
              <Text
                numberOfLines={1}
                ellipsizeMode="middle"
                style={{ flexShrink: 1, minWidth: 0, color: theme.colors.foreground, fontSize: FONT_SIZE - 1 }}
              >
                {disk.mount}
              </Text>
              <Text
                style={{
                  flexShrink: 0,
                  color: theme.colors.foregroundMuted,
                  fontSize: FONT_SIZE - 1,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatBytes(disk.usedBytes)} / {formatBytes(disk.totalBytes)} ·{" "}
                <Text style={{ color: percent >= 70 ? loadColor(theme, percent) : theme.colors.foreground }}>
                  {formatPercent(percent)}
                </Text>
              </Text>
            </View>
            <Meter theme={theme} percent={percent} height={METER_HEIGHT - 2} />
          </View>
        );
      }) : null}
    </View>
  );
}

function HostPopover({ theme, host, layout }: PluginPopoverProps) {
  return (
    <View style={{ minWidth: 240 }}>
      <HostDetails theme={theme} title={host.label} compact={layout.compact} />
    </View>
  );
}

/**
 * Paseo anchors a plugin popover to the whole footer rather than the row, and its backdrop ends
 * the hover, so wide layouts show the details in a card the row draws itself.
 * Stay within the row's width: Paseo paints the main pane above the sidebar, so anything wider
 * gets covered at the sidebar divider.
 */
function HostCard({
  theme,
  title,
  position,
}: {
  theme: PluginTheme;
  title: string;
  position?: { width: number; left: number } | null;
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        bottom: "100%",
        left: position ? position.left : 0,
        right: position ? undefined : 0,
        width: position ? position.width : undefined,
        maxWidth: CARD_MAX_WIDTH,
        marginBottom: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        overflow: "hidden",
        zIndex: 10,
        shadowColor: "#000000",
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      <HostDetails theme={theme} title={title} compact={false} />
    </View>
  );
}

// The host's name in Paseo, not os.hostname(): a WSL distro reports its Windows PC's hostname.
function HostDetails({ theme, title, compact }: { theme: PluginTheme; title: string; compact: boolean }) {
  const { data } = useHostStats();
  const rootStyle = {
    gap: 10,
    padding: compact ? 16 : 12,
    backgroundColor: theme.colors.surface1,
  };
  if (!data) {
    return (
      <View style={rootStyle}>
        <Text style={{ color: theme.colors.foregroundMuted, fontSize: FONT_SIZE }}>Loading...</Text>
      </View>
    );
  }

  const { current, history, memory, network, disks } = data;

  return (
    <View style={rootStyle}>
      <View style={{ gap: 2 }}>
        <Text style={{ color: theme.colors.foreground, fontSize: FONT_SIZE + 1 }}>{title}</Text>
        <Text style={{ color: theme.colors.foregroundMuted, fontSize: FONT_SIZE - 1 }}>
          up {formatUptime(data.uptimeSeconds)}
          {data.loadAverage
            ? ` · load ${data.loadAverage.map((n) => n.toFixed(2)).join(" ")}`
            : null}
        </Text>
      </View>
      <PreviewRow
        theme={theme}
        icon="Cpu"
        label="CPU"
        summary={`${data.cpuCount} cores`}
        value={formatPercent(current.cpuPercent)}
        color={loadColor(theme, current.cpuPercent)}
        values={history.map((s) => s.cpuPercent)}
      />
      <PreviewRow
        theme={theme}
        icon="MemoryStick"
        label="RAM"
        summary={`${formatBytes(memory.usedBytes)} / ${formatBytes(memory.totalBytes)}`}
        value={formatPercent(memoryPercent(memory))}
        color={severityColor(theme, memorySeverity(memory))}
        values={history.map((s) => s.memoryPercent)}
        detail={memoryDetail(memory)}
      />
      {network ? (
        <>
          <PreviewRow
            theme={theme}
            icon="ArrowDown"
            label="Host received"
            value={formatRate(current.rxBytesPerSec)}
            color={theme.colors.accent}
            values={scaleToPeak(history, (s) => s.rxBytesPerSec)}
          />
          <PreviewRow
            theme={theme}
            icon="ArrowUp"
            label="Host sent"
            value={formatRate(current.txBytesPerSec)}
            color={theme.colors.accent}
            values={scaleToPeak(history, (s) => s.txBytesPerSec)}
          />
        </>
      ) : null}
      {disks.length > 0 ? <DiskSection theme={theme} disks={disks} /> : null}
    </View>
  );
}

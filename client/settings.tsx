import type { PluginTheme } from "@getpaseo/plugin";
import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { Icon } from "@getpaseo/plugin/client/react-native";
import { SettingsCard, SettingsInput, SettingsRow, SettingsSection } from "@getpaseo/plugin/client/ui";
import { View } from "react-native";
import { COLOR_CHOICES, HOST_ICONS, appearanceSettings, hostPaint, type HostPaint } from "../shared/appearance";
import {
  COLOR_CHOICE_LABELS,
  HOST_ICON_GLYPHS,
  HOST_ICON_LABELS,
  hostIconColor,
  parseHexColor,
  swatchFill,
} from "./appearance";
import { Dropdown } from "./dropdown";

function Swatch({ theme, paint }: { theme: PluginTheme; paint: HostPaint }) {
  return (
    <View
      style={{
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: swatchFill(paint),
      }}
    />
  );
}

export function AppearanceSettings({ theme, host }: PluginSurfaceProps) {
  const settings = useSettings(appearanceSettings);
  const title = `Sidebar icon for ${host.label}`;
  if (settings.status === "loading") return null;
  if (settings.status !== "ready") {
    return (
      <SettingsSection title={title}>
        <SettingsCard>
          <SettingsRow label="Settings unavailable" error={settings.error} />
        </SettingsCard>
      </SettingsSection>
    );
  }

  const { values, revision } = settings;
  const save = (change: Partial<typeof values>) => void settings.save({ ...values, ...change }, revision);
  const iconColor = hostIconColor(theme, hostPaint(values));
  return (
    <SettingsSection title={title}>
      <SettingsCard>
        <SettingsRow label="Icon">
          <Dropdown
            theme={theme}
            label="Icon"
            value={values.icon}
            menuWidth={220}
            disabled={settings.saving}
            options={HOST_ICONS.map((icon) => ({
              value: icon,
              label: HOST_ICON_LABELS[icon],
              leading: <Icon name={HOST_ICON_GLYPHS[icon]} size={14} color={iconColor} />,
            }))}
            onChange={(icon) => save({ icon })}
          />
        </SettingsRow>
        <SettingsRow label="Color" error={settings.saveError}>
          <Dropdown
            theme={theme}
            label="Color"
            value={values.color}
            menuWidth={200}
            disabled={settings.saving}
            options={COLOR_CHOICES.map((color) => ({
              value: color,
              label: COLOR_CHOICE_LABELS[color],
              leading: <Swatch theme={theme} paint={hostPaint({ color, customColor: values.customColor })} />,
            }))}
            onChange={(color) => save({ color })}
          />
        </SettingsRow>
        {values.color === "custom" ? (
          <SettingsInput
            label="Custom color"
            hint="Six hex digits, like #b05c80"
            initialValue={values.customColor}
            placeholder="#7a6aa8"
            onChangeText={(text) => {
              const customColor = parseHexColor(text);
              if (customColor && customColor !== values.customColor) save({ customColor });
            }}
          />
        ) : null}
      </SettingsCard>
    </SettingsSection>
  );
}

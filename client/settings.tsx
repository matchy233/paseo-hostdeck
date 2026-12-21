import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { Icon } from "@getpaseo/plugin/client/react-native";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSelect } from "@getpaseo/plugin/client/ui";
import { HOST_COLORS, HOST_ICONS, appearanceSettings, type HostColor, type HostIcon } from "../shared/appearance";
import { HOST_ICON_GLYPHS, hostIconColor } from "./appearance";

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

const ICON_OPTIONS = HOST_ICONS.map((value) => ({ value, label: capitalize(value) }));
const COLOR_OPTIONS = HOST_COLORS.map((value) => ({ value, label: capitalize(value) }));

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
  return (
    <SettingsSection title={title}>
      <SettingsCard>
        <SettingsRow label="Preview" hint="Drawn before this host's row in the sidebar footer.">
          <Icon name={HOST_ICON_GLYPHS[values.icon]} size={16} color={hostIconColor(theme, values.color)} />
        </SettingsRow>
        <SettingsSelect<HostIcon>
          label="Icon"
          value={values.icon}
          options={ICON_OPTIONS}
          disabled={settings.saving}
          onValueChange={(icon) => save({ icon })}
        />
        <SettingsSelect<HostColor>
          label="Color"
          value={values.color}
          options={COLOR_OPTIONS}
          disabled={settings.saving}
          error={settings.saveError}
          onValueChange={(color) => save({ color })}
        />
      </SettingsCard>
    </SettingsSection>
  );
}

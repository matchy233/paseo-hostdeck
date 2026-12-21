import type { PluginTheme } from "@getpaseo/plugin";
import { Icon } from "@getpaseo/plugin/client/react-native";
import { useRef, useState, type ReactNode } from "react";
import {
  Modal,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type PressableStateCallbackType,
} from "react-native";
import { menuShadow } from "./appearance";

// Sync: Paseo packages/app/src/components/ui/dropdown-trigger.tsx (pointer "md" button) and
// components/ui/menu/menu-item.tsx + menu-overlay.tsx. Plugin settings only get a text-only select,
// so the host icon and color pickers draw Paseo's dropdown themselves.
const TRIGGER_HEIGHT = 32;
const ITEM_HEIGHT = 28;
const MENU_PADDING = 4;
const MENU_OFFSET = 4;

export interface DropdownOption<Value extends string> {
  value: Value;
  label: string;
  /** Icon or swatch before the label. */
  leading: ReactNode;
}

interface DropdownProps<Value extends string> {
  theme: PluginTheme;
  /** Names the control for screen readers: "Icon, Mini". */
  label: string;
  value: Value;
  options: readonly DropdownOption<Value>[];
  menuWidth: number;
  disabled?: boolean;
  onChange(value: Value): void;
}

interface Anchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

type HoverState = PressableStateCallbackType & { hovered?: boolean };

export function Dropdown<Value extends string>({
  theme,
  label,
  value,
  options,
  menuWidth,
  disabled,
  onChange,
}: DropdownProps<Value>) {
  const triggerRef = useRef<View>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];
  const open = () =>
    triggerRef.current?.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));
  const close = () => setAnchor(null);

  return (
    <>
      <Pressable
        ref={triggerRef}
        disabled={disabled}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${selected?.label ?? ""}`}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          minHeight: TRIGGER_HEIGHT,
          paddingHorizontal: 16,
          borderRadius: 9999,
          borderWidth: 1,
          borderColor: theme.colors.border,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        })}
      >
        {selected?.leading}
        <Text numberOfLines={1} style={{ flexShrink: 1, color: theme.colors.foreground, fontSize: 14 }}>
          {selected?.label}
        </Text>
        <View style={{ transform: [{ translateY: 1 }] }}>
          <Icon name="ChevronDown" size={14} color={theme.colors.foregroundMuted} />
        </View>
      </Pressable>
      <Modal visible={anchor !== null} transparent animationType="none" onRequestClose={close}>
        <Pressable
          accessibilityLabel="Close menu"
          onPress={close}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
        {anchor ? (
          <Menu theme={theme} anchor={anchor} width={menuWidth} count={options.length}>
            {options.map((option) => (
              <MenuItem
                key={option.value}
                theme={theme}
                option={option}
                selected={option.value === value}
                onSelect={() => {
                  close();
                  if (option.value !== value) onChange(option.value);
                }}
              />
            ))}
          </Menu>
        ) : null}
      </Modal>
    </>
  );
}

/** Below the trigger, right edges aligned; above it when the window has no room below. */
function Menu({
  theme,
  anchor,
  width,
  count,
  children,
}: {
  theme: PluginTheme;
  anchor: Anchor;
  width: number;
  count: number;
  children: ReactNode;
}) {
  const { height: viewportHeight } = useWindowDimensions();
  const height = count * ITEM_HEIGHT + MENU_PADDING * 2 + 2;
  const below = anchor.y + anchor.height + MENU_OFFSET;
  const top = below + height <= viewportHeight ? below : Math.max(0, anchor.y - MENU_OFFSET - height);
  const left = Math.max(0, anchor.x + anchor.width - width);
  return (
    <View
      accessibilityRole="menu"
      style={{
        position: "absolute",
        top,
        left,
        width,
        paddingVertical: MENU_PADDING,
        backgroundColor: theme.colors.surface1,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 8,
        overflow: "hidden",
        ...menuShadow(theme),
      }}
    >
      {children}
    </View>
  );
}

function MenuItem<Value extends string>({
  theme,
  option,
  selected,
  onSelect,
}: {
  theme: PluginTheme;
  option: DropdownOption<Value>;
  selected: boolean;
  onSelect(): void;
}) {
  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ selected }}
      onPress={onSelect}
      style={({ pressed, hovered }: HoverState) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        minHeight: ITEM_HEIGHT,
        marginHorizontal: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: "transparent",
        borderRadius: 6,
        backgroundColor: pressed || hovered ? theme.colors.surface2 : "transparent",
      })}
    >
      <View style={{ width: 16, alignItems: "center", justifyContent: "center" }}>{option.leading}</View>
      <Text
        numberOfLines={1}
        style={{ flexShrink: 1, minWidth: 0, fontSize: 14, lineHeight: 18, color: theme.colors.foreground }}
      >
        {option.label}
      </Text>
      {selected ? (
        <View style={{ marginLeft: "auto" }}>
          <Icon name="Check" size={16} color={theme.colors.foregroundMuted} />
        </View>
      ) : null}
    </Pressable>
  );
}

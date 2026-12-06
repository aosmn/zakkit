import { useThemeColor } from "@/components/Themed";
import { useAccents } from "@/components/useAccents";
import { useLanguage } from "@/context/LanguageContext";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

// Checked checkbox: deep teal, readable white tick in both themes
const SELECTED = "#0E7490";

interface ListItemProps {
  // Optional leading icon in a softly tinted circle
  icon?: {
    name: React.ComponentProps<typeof Feather>["name"];
    color: string;
  };
  // Optional small status dot in place of an icon (e.g. pending / completed)
  dot?: { color: string; label: string };

  // Text slots
  topStart?: string; // small muted line above the title
  midStart?: string; // title
  bottomStart?: string; // muted line under the title
  bottomStartColor?: string;
  midEnd?: string; // amount
  midEndColor?: string; // defaults to theme "text"

  // Last row of a group: no divider underneath
  last?: boolean;

  onPress: () => void;
  onLongPress?: () => void;

  // Multi-select: shows a checkbox
  selectionMode?: boolean;
  selected?: boolean;
}

// A flat list row: no card, a hairline divider between rows
export default function ListItem({
  icon,
  dot,
  topStart,
  midStart,
  bottomStart,
  bottomStartColor,
  midEnd,
  midEndColor,
  last = false,
  onPress,
  onLongPress,
  selectionMode = false,
  selected = false,
}: ListItemProps) {
  const { fontScale } = useWindowDimensions();
  // With very large text, put the amount under the title so neither is squeezed
  const stacked = fontScale > 1.3;
  const { lang } = useLanguage();
  const webRTL = lang === "ar" && Platform.OS === "web";
  const startAlign = { textAlign: webRTL ? "right" : "left" } as const;
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const accents = useAccents();

  const amount =
    midEnd != null ? (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.amount,
          { color: midEndColor ?? text },
          stacked && { marginTop: 4, maxWidth: "100%", ...startAlign },
        ]}
      >
        {midEnd}
      </Text>
    ) : null;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole={selectionMode ? "checkbox" : "button"}
      accessibilityState={selectionMode ? { checked: selected } : undefined}
      style={({ pressed }) => [
        styles.row,
        selected
          ? { backgroundColor: accents.selected }
          : pressed && { backgroundColor: accents.pressed },
      ]}
    >
      {selectionMode && (
        <View
          style={[
            styles.checkbox,
            selected ? { backgroundColor: SELECTED, borderColor: SELECTED } : { borderColor: muted },
          ]}
        >
          {selected && <Feather name="check" size={16} color="#fff" />}
        </View>
      )}
      {icon && (
        <View style={[styles.icon, { backgroundColor: icon.color + "26" }]}>
          <Feather name={icon.name} size={18} color={icon.color} />
        </View>
      )}
      {dot && (
        <View
          style={[styles.dot, { backgroundColor: dot.color }]}
          accessible
          accessibilityLabel={dot.label}
        />
      )}

      {/* Text and amount sit above the divider, which starts after the icon */}
      <View style={[styles.body, !last && { borderBottomWidth: 1, borderBottomColor: accents.divider }]}>
        <View style={styles.startCol}>
          {topStart != null && <Text style={[styles.top, { color: muted }, startAlign]}>{topStart}</Text>}
          {midStart != null && <Text style={[styles.title, { color: text }, startAlign]}>{midStart}</Text>}
          {bottomStart != null && (
            <Text style={[styles.sub, { color: bottomStartColor ?? muted }, startAlign]}>{bottomStart}</Text>
          )}
          {stacked && amount}
        </View>
        {!stacked && amount}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 10,
    marginHorizontal: -6,
    paddingHorizontal: 6,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  body: {
    flex: 1,
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  startCol: { flex: 1, gap: 2 },
  top: { fontSize: 12, fontFamily: "Inter_400Regular" },
  title: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  amount: { fontSize: 16, fontFamily: "Inter_700Bold", flexShrink: 0, maxWidth: "55%" },
});

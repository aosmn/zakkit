import { useThemeColor } from "@/components/Themed";
import { BLOCK_GAP } from "@/constants/Spacing";
import React from "react";
import { StyleSheet, Text } from "react-native";

// Small section label above a group of rows ("EGP", "Pending", "Wealth breakdown")
export default function GroupHeader({ label, first = false }: { label: string; first?: boolean }) {
  const muted = useThemeColor({}, "muted");
  return (
    <Text
      style={[styles.text, { color: muted }, first && { marginTop: 0 }]}
      accessibilityRole="header"
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    marginTop: BLOCK_GAP,
    marginBottom: 2,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
});

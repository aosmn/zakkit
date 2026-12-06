import { useThemeColor } from "@/components/Themed";
import { useColorScheme } from "@/components/useColorScheme";
import { useLanguage } from "@/context/LanguageContext";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface Props {
  count: number;
  total: number;
  onSelectAll: () => void;
  onDelete: () => void;
  onCancel: () => void;
}

// Solid red with at least 4.5:1 contrast against white text
const DELETE_BG = "#DC2626";

// Shown at the top of a list while items are selected
export default function SelectionBar({ count, total, onSelectAll, onDelete, onCancel }: Props) {
  const { t } = useLanguage();
  const card = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const border = useThemeColor({}, "border");
  // Light teal fails contrast on white, so light mode uses the deeper teal
  const tint = useThemeColor({}, "tint");
  const link = useColorScheme() === "dark" ? tint : "#0E7490";
  const allSelected = count >= total;

  return (
    <View style={[styles.bar, { backgroundColor: card, borderColor: border }]}>
      <Pressable
        onPress={onCancel}
        hitSlop={8}
        style={styles.iconBtn}
        accessibilityRole="button"
        accessibilityLabel={t("cancel")}
      >
        <Feather name="x" size={20} color={text} />
      </Pressable>
      <Text style={[styles.count, { color: text }]} accessibilityLiveRegion="polite">
        {t("selectedCount", { n: count })}
      </Text>
      {!allSelected && (
        <Pressable onPress={onSelectAll} hitSlop={6} style={styles.textBtn} accessibilityRole="button">
          <Text style={[styles.textBtnLabel, { color: link }]}>{t("selectAll")}</Text>
        </Pressable>
      )}
      <Pressable
        onPress={onDelete}
        style={[styles.deleteBtn, { backgroundColor: DELETE_BG }]}
        accessibilityRole="button"
        accessibilityLabel={t("deleteSelected", { n: count })}
      >
        <Feather name="trash-2" size={16} color="#fff" />
        <Text style={styles.deleteLabel}>{t("delete")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  count: { flex: 1, fontSize: 16, fontFamily: "Inter_600SemiBold" },
  textBtn: { minHeight: 44, justifyContent: "center", paddingHorizontal: 6 },
  textBtnLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  deleteLabel: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});

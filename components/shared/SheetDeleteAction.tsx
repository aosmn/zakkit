import { useThemeColor } from "@/components/Themed";
import { useColorScheme } from "@/components/useColorScheme";
import { useLanguage } from "@/context/LanguageContext";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

// "Delete item" at the bottom of an edit sheet, asking for confirmation in place
export default function SheetDeleteAction({ onDelete }: { onDelete: () => void }) {
  const { t } = useLanguage();
  const [confirming, setConfirming] = useState(false);
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");
  // Red that keeps 4.5:1 contrast on the sheet in both themes
  const danger = useColorScheme() === "dark" ? "#F87171" : "#DC2626";

  if (!confirming) {
    return (
      <Pressable onPress={() => setConfirming(true)} style={styles.link} accessibilityRole="button">
        <Text style={[styles.linkText, { color: danger }]}>{t("deleteItem")}</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.confirm}>
      <Text style={[styles.question, { color: text }]}>{t("deleteThisItem")}</Text>
      <View style={styles.buttons}>
        <Pressable
          style={[styles.btn, { borderColor: border }]}
          onPress={() => setConfirming(false)}
          accessibilityRole="button"
        >
          <Text style={[styles.btnText, { color: muted }]}>{t("cancel")}</Text>
        </Pressable>
        <Pressable style={[styles.btn, { borderColor: danger }]} onPress={onDelete} accessibilityRole="button">
          <Text style={[styles.btnText, { color: danger }]}>{t("delete")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  link: { alignItems: "center", justifyContent: "center", minHeight: 44, paddingVertical: 12 },
  linkText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  confirm: { marginTop: 12 },
  question: { fontSize: 15, fontFamily: "Inter_600SemiBold", textAlign: "center", marginBottom: 12 },
  buttons: { flexDirection: "row", gap: 10 },
  btn: { flex: 1, borderWidth: 1, borderRadius: 12, minHeight: 48, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});

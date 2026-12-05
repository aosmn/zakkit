import { useThemeColor } from "@/components/Themed";
import FormInput from "@/components/shared/FormInput";
import GradientButton from "@/components/shared/GradientButton";
import { G } from "@/constants/Gradients";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { defaultZakahYearName, formatCurrency } from "@/utils/formatting";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  visible: boolean;
  onClose: () => void;
}

// Confirms closing the open zakah year: asks for a name (prefilled with the
// current Hijri year), shows what's being frozen, and warns it can't be undone.
export default function CloseYearModal({ visible, onClose }: Props) {
  const { calculation, state, closeYear, activePerson, people } = useZakah();
  const { t } = useLanguage();
  const { baseCurrency } = state.priceSettings;
  const insets = useSafeAreaInsets();

  const bg = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");

  const [name, setName] = useState("");

  useEffect(() => {
    if (visible) setName(defaultZakahYearName(t("hijriSuffix")));
  }, [visible]);

  const { zakahDueBaseCurrency: due, totalPaidBaseCurrency: paid } = calculation;
  const overpaid = Math.max(0, paid - due);
  const canSubmit = name.trim().length > 0;

  function handleClose() {
    if (!canSubmit) return;
    if (closeYear(name)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onClose();
  }

  const rows: [string, string][] = [
    [t("totalWealth"), formatCurrency(calculation.totalWealthBaseCurrency, baseCurrency)],
    [t("zakahDue"), formatCurrency(due, baseCurrency)],
    [t("totalPaid"), formatCurrency(paid, baseCurrency)],
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <KeyboardAvoidingView behavior="padding" style={styles.kav}>
          <Pressable
            style={[styles.sheet, { backgroundColor: bg, paddingBottom: 24 + insets.bottom }]}
          >
            <Text style={[styles.title, { color: text }]} accessibilityRole="header">
              {t("closeYear")}
            </Text>
            {people.length > 1 && (
              <Text style={[styles.person, { color: muted }]}>{activePerson.name}</Text>
            )}
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <FormInput
                label={t("yearName")}
                value={name}
                onChangeText={setName}
                maxLength={40}
                returnKeyType="done"
                onSubmitEditing={handleClose}
              />

              <View style={[styles.summary, { borderColor: border }]}>
                {rows.map(([label, value]) => (
                  <View key={label} style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: muted }]}>{label}</Text>
                    <Text style={[styles.summaryValue, { color: text }]}>{value}</Text>
                  </View>
                ))}
                {!calculation.isAboveNisab && (
                  <Text style={[styles.note, { color: muted }]}>{t("belowNisab")}</Text>
                )}
              </View>

              {overpaid > 0 && (
                <Text style={[styles.note, { color: text }]}>
                  {t("overpaidNote", { amount: formatCurrency(overpaid, baseCurrency) })}
                </Text>
              )}

              <Text style={[styles.desc, { color: muted }]}>{t("closeYearDesc")}</Text>

              <GradientButton
                label={t("closeYear")}
                onPress={handleClose}
                colors={G.tealCyan}
                disabled={!canSubmit}
                style={styles.confirmBtn}
              />
              <Pressable onPress={onClose} style={styles.cancelBtn} accessibilityRole="button">
                <Text style={[styles.cancelText, { color: muted }]}>{t("cancel")}</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  kav: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxWidth: 540,
    maxHeight: "90%",
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  person: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  summary: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
    marginBottom: 12,
    gap: 8,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  summaryLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  summaryValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", flexShrink: 1, textAlign: "right" },
  note: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 10 },
  desc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 16 },
  confirmBtn: { borderRadius: 12, paddingVertical: 14, marginTop: 4 },
  cancelBtn: { alignItems: "center", paddingVertical: 12, minHeight: 44, justifyContent: "center" },
  cancelText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});

import { useThemeColor } from "@/components/Themed";
import PaymentItem from "@/components/payments/PaymentItem";
import { useLanguage } from "@/context/LanguageContext";
import { ClosedZakahYear } from "@/types";
import { formatCurrency, formatDate } from "@/utils/formatting";
import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  year: ClosedZakahYear | undefined;
  onClose: () => void;
}

const noop = () => {};

// Read-only view of a closed zakah year: the figures frozen when it was
// closed, and the payments made during it.
export default function ClosedYearSheet({ year, onClose }: Props) {
  const { t, lang } = useLanguage();
  const insets = useSafeAreaInsets();

  const bg = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");

  if (!year) return null;
  const cur = year.baseCurrency;
  const money = (n: number) => formatCurrency(n, cur);

  const rows: [string, string][] = [
    [t("zakahDue"), money(year.zakahDue)],
    [t("totalPaid"), money(year.totalPaid)],
    [t("totalWealth"), money(year.totalWealth)],
    [t("currencies"), money(year.breakdown.currenciesTotal)],
    [t("gold"), money(year.breakdown.goldTotal)],
    [t("silver"), money(year.breakdown.silverTotal)],
    [t("nisabThreshold"), money(year.nisabValue)],
  ];

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: bg, paddingBottom: 24 + insets.bottom }]}
        >
          <Text style={[styles.title, { color: text }]} accessibilityRole="header">
            {year.name}
          </Text>
          <Text style={[styles.subtitle, { color: muted }]}>
            {t("closedOn", { date: formatDate(year.closedAt, lang) })}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={[styles.summary, { borderColor: border }]}>
              {rows.map(([label, value]) => (
                <View key={label} style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: muted }]}>{label}</Text>
                  <Text style={[styles.summaryValue, { color: text }]}>{value}</Text>
                </View>
              ))}
              <Text style={[styles.note, { color: muted }]}>
                {year.isAboveNisab ? t("aboveNisab") : t("belowNisab")}
                {" · "}
                {t("pricesAtClose", {
                  gold: money(year.goldPricePerGram),
                  silver: money(year.silverPricePerGram),
                })}
              </Text>
              {year.overpaid > 0 && (
                <Text style={[styles.note, { color: text }]}>
                  {t("overpaidBy", { amount: money(year.overpaid) })}
                </Text>
              )}
            </View>

            <Text style={[styles.section, { color: muted }]}>{t("tabPayments")}</Text>
            {year.payments.length === 0 ? (
              <Text style={[styles.empty, { color: muted }]}>{t("noPaymentsThisYear")}</Text>
            ) : (
              year.payments.map((p) => (
                <PaymentItem key={p.id} payment={p} onPress={noop} onLongPress={noop} />
              ))
            )}

            <Pressable onPress={onClose} style={styles.doneBtn} accessibilityRole="button">
              <Text style={[styles.doneText, { color: muted }]}>{t("done")}</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxWidth: 540,
    maxHeight: "90%",
    width: "100%",
    alignSelf: "center",
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 2,
    marginBottom: 16,
  },
  summary: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 16, gap: 8 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  summaryLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  summaryValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", flexShrink: 1, textAlign: "right" },
  note: { fontSize: 13, fontFamily: "Inter_500Medium" },
  section: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  empty: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 8 },
  doneBtn: { alignItems: "center", paddingVertical: 12, minHeight: 44, justifyContent: "center" },
  doneText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});

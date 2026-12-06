import ClosedYearSheet from "@/components/summary/ClosedYearSheet";
import CloseYearModal from "@/components/summary/CloseYearModal";
import SummaryCard from "@/components/summary/SummaryCard";
import ZakahBreakdownCard from "@/components/summary/ZakahBreakdownCard";
import GradientButton from "@/components/shared/GradientButton";
import ListItem from "@/components/shared/ListItem";
import TourTarget from "@/components/tour/TourTarget";
import { useThemeColor } from "@/components/Themed";
import { G } from "@/constants/Gradients";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { ClosedZakahYear } from "@/types";
import { formatCurrency, formatDate } from "@/utils/formatting";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ZakahScreen() {
  const bg = useThemeColor({}, "background");
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");
  const success = useThemeColor({}, "success");
  const { t, lang } = useLanguage();
  const { calculation, state, closedYears, closeYearBlocker } = useZakah();
  const { baseCurrency } = state.priceSettings;

  const [showClose, setShowClose] = useState(false);
  const [viewingYear, setViewingYear] = useState<ClosedZakahYear | undefined>();

  const closeHint =
    closeYearBlocker === "empty"
      ? t("closeYearBlockedEmpty")
      : closeYearBlocker === "pending"
      ? t("closeYearBlockedPending")
      : closeYearBlocker === "unpaid"
        ? t("closeYearBlockedUnpaid", {
            amount: formatCurrency(calculation.remainingBaseCurrency, baseCurrency),
          })
        : t("closeYearReady");

  return (
    <SafeAreaView edges={["top"]} style={[styles.safe, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <TourTarget id="summary" style={{ marginBottom: 14 }}>
            <SummaryCard />
          </TourTarget>

          {/* Close the open zakah year once everything due is paid */}
          <TourTarget id="close" style={styles.closeSection}>
            <GradientButton
              label={t("closeYear")}
              onPress={() => setShowClose(true)}
              colors={G.tealCyan}
              disabled={closeYearBlocker !== null}
              style={styles.closeBtn}
            />
            <Text style={[styles.closeHint, { color: muted }]}>{closeHint}</Text>
          </TourTarget>

          <ZakahBreakdownCard />

          {closedYears.length > 0 && (
            <>
              <View style={styles.groupHeaderRow}>
                <Text style={[styles.groupHeaderText, { color: muted }]} accessibilityRole="header">
                  {t("pastYears")}
                </Text>
                <View style={[styles.groupHeaderLine, { backgroundColor: border }]} />
              </View>
              {closedYears.map((year) => (
                <ListItem
                  key={year.id}
                  icon={{ name: "check-circle", gradient: G.emerald }}
                  topStart={t("closedOn", { date: formatDate(year.closedAt, lang) })}
                  midStart={year.name}
                  midEnd={formatCurrency(year.totalPaid, year.baseCurrency)}
                  bottomStart={
                    year.overpaid > 0
                      ? t("overpaidBy", { amount: formatCurrency(year.overpaid, year.baseCurrency) })
                      : year.isAboveNisab
                        ? undefined
                        : t("belowNisab")
                  }
                  accentColor={success}
                  onPress={() => setViewingYear(year)}
                />
              ))}
            </>
          )}

          <View style={styles.spacer} />
        </View>
      </ScrollView>

      <CloseYearModal visible={showClose} onClose={() => setShowClose(false)} />
      <ClosedYearSheet year={viewingYear} onClose={() => setViewingYear(undefined)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  inner: {
    padding: 16,
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  closeSection: { marginBottom: 18 },
  closeBtn: { borderRadius: 12, paddingVertical: 14 },
  closeHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 8,
  },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 8,
  },
  groupHeaderText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginEnd: 8,
    letterSpacing: 0.5,
  },
  groupHeaderLine: { flex: 1, height: 1 },
  spacer: { height: 90 },
});

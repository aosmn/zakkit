import ClosedYearSheet from "@/components/summary/ClosedYearSheet";
import CloseYearModal from "@/components/summary/CloseYearModal";
import SummaryCard from "@/components/summary/SummaryCard";
import ZakahBreakdownCard from "@/components/summary/ZakahBreakdownCard";
import GradientButton from "@/components/shared/GradientButton";
import GroupHeader from "@/components/shared/GroupHeader";
import ListItem from "@/components/shared/ListItem";
import TourTarget from "@/components/tour/TourTarget";
import { useThemeColor } from "@/components/Themed";
import { useColorScheme } from "@/components/useColorScheme";
import { useAccents } from "@/components/useAccents";
import { G } from "@/constants/Gradients";
import { BLOCK_GAP, PAGE_PADDING } from "@/constants/Spacing";
import { Feather } from "@expo/vector-icons";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { ClosedZakahYear } from "@/types";
import { formatCurrency, formatDate } from "@/utils/formatting";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function ZakahScreen() {
  const bg = useThemeColor({}, "background");
  const muted = useThemeColor({}, "muted");
  const accents = useAccents();
  const card = useThemeColor({}, "card");
  const isDark = useColorScheme() === "dark";
  // The theme's light border is too faint on the light background (callout and separator)
  const themeBorder = useThemeColor({}, "border");
  const calloutBorder = isDark ? themeBorder : "#E5E7EB";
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
    <View style={[styles.safe, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <TourTarget id="summary">
            <SummaryCard />
          </TourTarget>

          {/* Close the open zakah year once everything due is paid */}
          {/* While the year can't be closed, say why instead of showing a disabled button */}
          <TourTarget id="close" style={styles.closeSection}>
            {closeYearBlocker === null ? (
              <>
                <GradientButton
                  label={t("closeYear")}
                  onPress={() => setShowClose(true)}
                  colors={G.tealCyan}
                  style={styles.closeBtn}
                  textStyle={styles.closeBtnText}
                />
                <Text style={[styles.closeHint, { color: muted }]}>{closeHint}</Text>
              </>
            ) : (
              <View style={[styles.infoRow, { backgroundColor: card, borderColor: calloutBorder }]}>
                <Feather name="info" size={16} color={muted} />
                <Text style={[styles.infoText, { color: muted }]}>{closeHint}</Text>
              </View>
            )}
          </TourTarget>

          <ZakahBreakdownCard />

          {closedYears.length > 0 && (
            <>
              <View style={[styles.separator, { backgroundColor: calloutBorder }]} />
              <GroupHeader label={t("pastYears")} />
              {closedYears.map((year, i) => {
                const note =
                  year.overpaid > 0
                    ? t("overpaidBy", { amount: formatCurrency(year.overpaid, year.baseCurrency) })
                    : year.isAboveNisab
                      ? undefined
                      : t("belowNisab");
                const closed = t("closedOn", { date: formatDate(year.closedAt, lang) });
                return (
                  <ListItem
                    key={year.id}
                    icon={{ name: "check-circle", color: accents.emerald }}
                    midStart={year.name}
                    bottomStart={note ? `${closed} · ${note}` : closed}
                    midEnd={formatCurrency(year.totalPaid, year.baseCurrency)}
                    last={i === closedYears.length - 1}
                    onPress={() => setViewingYear(year)}
                  />
                );
              })}
            </>
          )}

          <View style={styles.spacer} />
        </View>
      </ScrollView>

      <CloseYearModal visible={showClose} onClose={() => setShowClose(false)} />
      <ClosedYearSheet year={viewingYear} onClose={() => setViewingYear(undefined)} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  inner: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: 12,
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  closeSection: { marginTop: BLOCK_GAP },
  closeBtn: { minHeight: 48, paddingVertical: 12, borderRadius: 12 },
  closeBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  closeHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 8,
  },
  // Callout card explaining why the year can't be closed yet
  // Icon centred against the text; same 16pt side padding as the subtotal cards
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18, fontFamily: "Inter_400Regular" },
  // Full-width line between this year's figures and past years
  separator: { height: 1, marginTop: BLOCK_GAP },
  spacer: { height: 90 },
});

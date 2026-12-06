import { useThemeColor } from "@/components/Themed";
import { useAccents } from "@/components/useAccents";
import GroupHeader from "@/components/shared/GroupHeader";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { formatCurrency, formatWeight } from "@/utils/formatting";
import { ZAKAH_RATE } from "@/utils/zakahCalculations";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

type Row = {
  label: string;
  value: string;
  sub?: string;
  zakah: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  color: string;
};

// Wealth by kind of asset, as flat rows, then the total
export default function ZakahBreakdownCard() {
  const { calculation, state } = useZakah();
  const { t, lang } = useLanguage();
  const { breakdown, totalWealthBaseCurrency, zakahDueBaseCurrency } = calculation;
  const { baseCurrency } = state.priceSettings;
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");
  const accents = useAccents();
  const webRTL = lang === "ar" && Platform.OS === "web";
  const start = { textAlign: webRTL ? "right" : "left" } as const;

  const goldPureGrams = state.metalHoldings
    .filter((h) => h.type === "gold")
    .reduce((sum, h) => {
      const purityFraction = h.purityUnit === "karats" ? h.purity / 24 : h.purity / 100;
      return sum + h.weightGrams * purityFraction;
    }, 0);
  const silverWeightTotal = state.metalHoldings
    .filter((h) => h.type === "silver")
    .reduce((sum, h) => sum + h.weightGrams, 0);

  const zakahLabel = (amount: number) => `${t("zakahColon")} ${formatCurrency(amount, baseCurrency)}`;

  const rows: Row[] = [
    {
      label: t("currencies"),
      value: formatCurrency(breakdown.currenciesTotal, baseCurrency),
      sub: t("cashAndAccounts"),
      zakah: zakahLabel(breakdown.currenciesTotal * ZAKAH_RATE),
      icon: "credit-card",
      color: accents.cyan,
    },
    {
      label: t("gold"),
      value: formatCurrency(breakdown.goldTotal, baseCurrency),
      sub: goldPureGrams > 0 ? `${formatWeight(goldPureGrams, lang)} ${t("eq24k")}` : undefined,
      zakah: zakahLabel(breakdown.goldTotal * ZAKAH_RATE),
      icon: "star",
      color: accents.gold,
    },
    {
      label: t("silver"),
      value: formatCurrency(breakdown.silverTotal, baseCurrency),
      sub: silverWeightTotal > 0 ? formatWeight(silverWeightTotal, lang) : undefined,
      zakah: zakahLabel(breakdown.silverTotal * ZAKAH_RATE),
      icon: "disc",
      color: accents.silver,
    },
  ];

  return (
    <View>
      <GroupHeader label={t("wealthBreakdown")} />
      {rows.map((row, i) => (
        <View key={row.label} style={styles.row}>
          <View style={[styles.icon, { backgroundColor: row.color + "26" }]}>
            <Feather name={row.icon} size={18} color={row.color} />
          </View>
          <View
            style={[
              styles.body,
              i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: accents.divider },
            ]}
          >
            <View style={styles.textCol}>
              <Text style={[styles.label, { color: text }, start]}>{row.label}</Text>
              {row.sub ? <Text style={[styles.sub, { color: muted }, start]}>{row.sub}</Text> : null}
              <Text style={[styles.zakah, { color: accents.amber }, start]}>{row.zakah}</Text>
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.value, { color: text }]}>
              {row.value}
            </Text>
          </View>
        </View>
      ))}

      {/* Total wealth */}
      <View style={[styles.totalRow, { borderTopColor: border }]}>
        <View style={styles.textCol}>
          <Text style={[styles.totalLabel, { color: text }, start]}>{t("totalWealth")}</Text>
          <Text style={[styles.zakah, { color: accents.amber }, start]}>{zakahLabel(zakahDueBaseCurrency)}</Text>
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.totalValue, { color: text }]}>
          {formatCurrency(totalWealthBaseCurrency, baseCurrency)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  body: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  textCol: { flex: 1, gap: 2 },
  label: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  zakah: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  value: { fontSize: 16, fontFamily: "Inter_700Bold", flexShrink: 0, maxWidth: "55%" },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  totalLabel: { fontSize: 15, fontFamily: "Inter_700Bold" },
  totalValue: { fontSize: 18, fontFamily: "Inter_700Bold", flexShrink: 0, maxWidth: "55%" },
});

import { useColorScheme } from "@/components/useColorScheme";
import { G } from "@/constants/Gradients";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { formatCurrency } from "@/utils/formatting";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

export default function SummaryCard() {
  const { calculation, state } = useZakah();
  const { lang } = useLanguage();
  const isRTL = lang === "ar";
  const isWeb = Platform.OS === "web";
  const { t } = useLanguage();
  const {
    zakahDueBaseCurrency,
    totalPaidBaseCurrency,
    remainingBaseCurrency,
    nisabValueBaseCurrency,
    isAboveNisab,
  } = calculation;
  const { baseCurrency } = state.priceSettings;

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const isPaid = remainingBaseCurrency <= 0;
  const heroColor = "#fff";
  const progress =
    zakahDueBaseCurrency > 0
      ? Math.min(totalPaidBaseCurrency / zakahDueBaseCurrency, 1)
      : 0;
  const shadowColor = isDark ? "#000" : "#0E7490";
  const shadowOpacity = 0.25;
  // Secondary text: slightly dimmed on the dark gradient; solid white on the brighter
  // light-mode gradient, where dimmed white falls below 4.5:1
  const soft = { color: isDark ? "rgba(255,255,255,0.85)" : "#fff" };
  const gradient = isDark ? G.tealCyanDark : G.tealCyan;

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={[styles.card, { shadowColor, shadowOpacity }]}
    >
      <Text style={[styles.title, soft]}>{t("zakahSummary")}</Text>

      {/* Hero: zakah due */}
      <Text
        style={[
          styles.heroValue,
          {
            color: heroColor,
            textAlign: isRTL ? "right" : "left",
            marginEnd: !isWeb ? "auto" : 0,
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {formatCurrency(zakahDueBaseCurrency, baseCurrency)}
      </Text>

      {/* Progress label + bar */}
      <Text style={[styles.progressLabel, soft]}>
        {isPaid
          ? t("fullyPaid")
          : `${Math.round(progress * 100)}% ${t("paid")}`}
      </Text>
      <View style={styles.progressTrack}>
        <LinearGradient
          colors={["#84CC16", "#38CCDE"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressFill, { width: `${progress * 100}%` as any }]}
        />
      </View>

      {/* Sub rows: paid (left) + remaining (right) */}
      <View style={styles.subRow}>
        <View style={styles.subCol}>
          <Text style={[styles.rowLabel, soft]}>{t("totalPaid")}</Text>
          <Text
            style={[
              styles.rowValue,
              {
                textAlign: isRTL ? "right" : "left",
                marginEnd: !isWeb ? "auto" : 0,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatCurrency(totalPaidBaseCurrency, baseCurrency)}
          </Text>
        </View>
        <View style={styles.subCol}>
          <Text
            style={[
              styles.rowLabel,
              soft,
              {
                textAlign: isRTL ? "left" : "right",
                marginStart: !isWeb ? "auto" : 0,
              },
            ]}
          >
            {t("remaining")}
          </Text>
          <Text
            style={[
              styles.rowValue,
              {
                marginStart: !isWeb ? "auto" : 0,
                textAlign: isRTL ? "left" : "right",
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatCurrency(remainingBaseCurrency, baseCurrency)}
          </Text>
        </View>
      </View>

      {/* Nisab */}
      <View style={styles.nisabRow}>
        <Text style={[styles.nisabLabel, soft]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {t("nisabThreshold")}:{" "}
          {formatCurrency(nisabValueBaseCurrency, baseCurrency)}
        </Text>
        <View style={styles.nisabBadge}>
          <Feather name={isAboveNisab ? "check" : "x"} size={12} color="#fff" />
          <Text style={styles.nisabBadgeText}>
            {isAboveNisab ? t("aboveNisab") : t("belowNisab")}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  heroLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    marginBottom: 4,
  },
  heroValue: {
    fontSize: 40,
    fontFamily: "Inter_800ExtraBold",
    marginBottom: 12,
  },
  progressLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginBottom: 12,
    overflow: "hidden",
  },
  progressFill: { height: 6, borderRadius: 3 },
  subRow: { flexDirection: "row", justifyContent: "space-between" },
  subCol: { flex: 1 },
  rowLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  rowValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    marginTop: 2,
  },
  nisabRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },
  nisabLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginEnd: 8,
  },
  nisabBadge: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  nisabBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});

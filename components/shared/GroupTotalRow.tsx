import { useThemeColor } from "@/components/Themed";
import { useColorScheme } from "@/components/useColorScheme";
import { G } from "@/constants/Gradients";
import { BLOCK_GAP } from "@/constants/Spacing";
import { useLanguage } from "@/context/LanguageContext";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

interface Props {
  label: string;
  value: string;
  sub?: string;
  rightSub?: string;
  zakah?: string;
  // "subtotal": a quiet line under a group's rows
  // "total": the page total, a gradient card
  variant?: "subtotal" | "total";
  gradient?: [string, string];
}

export default function GroupTotalRow({
  label,
  value,
  sub,
  rightSub,
  zakah,
  variant = "subtotal",
  gradient = G.tealCyanDark,
}: Props) {
  const { lang } = useLanguage();
  const webRTL = lang === "ar" && Platform.OS === "web";
  const start = { textAlign: webRTL ? "right" : "left" } as const;
  const end = { textAlign: webRTL ? "left" : "right" } as const;
  const muted = useThemeColor({}, "muted");
  const text = useThemeColor({}, "text");
  const isDark = useColorScheme() === "dark";
  // Grey card behind the subtotal; the secondary text is darkened in light mode
  // so it keeps 4.5:1 contrast on the grey
  const subBg = isDark ? "#1E293B" : "#F1F3F5";
  const subMuted = isDark ? muted : "#4B5563";

  if (variant === "subtotal") {
    return (
      // A grey card under its group's rows
      <View style={[styles.subRow, { backgroundColor: subBg }]}>
        <View style={styles.flex}>
          <Text style={[styles.subLabel, { color: text }, start]}>{label}</Text>
          {sub ? <Text style={[styles.subLine, { color: subMuted }, start]}>{sub}</Text> : null}
          {zakah ? <Text style={[styles.subLine, { color: subMuted }, start]}>{zakah}</Text> : null}
        </View>
        <View>
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.subValue, { color: text }, end]}>
            {value}
          </Text>
          {rightSub ? <Text style={[styles.subLine, { color: subMuted }, end]}>{rightSub}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.total}>
      <View style={styles.flex}>
        <Text style={[styles.totalLabel, start]}>{label}</Text>
        {sub ? <Text style={[styles.totalLine, start]}>{sub}</Text> : null}
        {zakah ? <Text style={[styles.totalLine, start]}>{zakah}</Text> : null}
      </View>
      <View style={styles.totalEnd}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.totalValue, end]}>
          {value}
        </Text>
        {rightSub ? <Text style={[styles.totalLine, end]}>{rightSub}</Text> : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  subRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  subLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  subLine: { fontSize: 12, fontFamily: "Inter_400Regular" },
  subValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  total: {
    marginTop: BLOCK_GAP,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  totalEnd: { flexShrink: 0, maxWidth: "55%" },
  totalLabel: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  totalLine: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#fff" },
  totalValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
});

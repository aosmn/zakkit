import { useThemeColor } from "@/components/Themed";
import { BLOCK_GAP } from "@/constants/Spacing";
import { useLanguage } from "@/context/LanguageContext";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface Props {
  value: "currency" | "label" | null;
  onChange: (mode: "currency" | "label") => void;
}

export default function GroupByToggle({ value, onChange }: Props) {
  const { t } = useLanguage();
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");
  const chromeText = useThemeColor({}, "chromeText");
  const card = useThemeColor({}, "card");

  return (
    <View
      style={[
        styles.row,
        {
          flexDirection: "row",
          alignSelf: "flex-start",
        },
      ]}
    >
      <Text style={[styles.label, { color: muted }]}>{t("group")}</Text>
      <View style={[styles.segControl, { backgroundColor: border }]}>
        {(["currency", "label"] as const).map((mode) => {
          const active = value === mode;
          return (
            <Pressable
              key={mode}
              style={[styles.seg, active && { backgroundColor: card }]}
              onPress={() => onChange(mode)}
              hitSlop={{ top: 3, bottom: 3 }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text
                style={[styles.segText, { color: active ? chromeText : muted }]}
              >
                {mode === "currency" ? t("groupByCurrency") : t("groupByLabel")}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    gap: 12,
    marginTop: BLOCK_GAP,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  segControl: {
    flexDirection: "row",
    borderRadius: 24,
    alignSelf: "flex-start",
    padding: 3,
  },
  seg: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 20,
    overflow: "hidden",
  },
segText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});

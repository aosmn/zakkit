import { useThemeColor } from "@/components/Themed";
import GradientButton from "@/components/shared/GradientButton";
import { G } from "@/constants/Gradients";
import { useLanguage } from "@/context/LanguageContext";
import { TOUR_STEPS, useTour } from "@/context/TourContext";
import React, { useEffect, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { Modal, Platform, Pressable, StatusBar, StyleSheet, Text, useWindowDimensions, View } from "react-native";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const PAD = 6; // space between the target and the highlight ring
const DIM = "rgba(0,0,0,0.8)";
const RETRY_MS = 120;
const MAX_TRIES = 15; // ~1.8s for the tab switch and layout to settle

function measure(ref: React.RefObject<View | null>): Promise<Rect | null> {
  return new Promise((resolve) => {
    const node = ref.current;
    if (!node) return resolve(null);
    node.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  });
}

// Dims the screen except for the current step's target and shows a tip card.
export default function TourOverlay() {
  const { active, stepIndex, targetsFor, next, back, finish } = useTour();
  const { t, lang } = useLanguage();
  const { width: winW, height: winH } = useWindowDimensions();
  const card = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const tint = useThemeColor({}, "tint");

  const [rect, setRect] = useState<Rect | null>(null);
  // The overlay's own size, used to place the tip card
  const [box, setBox] = useState({ w: winW, h: winH });
  // On Android, measureInWindow reports positions below the status bar, while the
  // overlay's dialog window starts at the top of the screen
  const offsetY = Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0;
  const [ready, setReady] = useState(false);
  const step = TOUR_STEPS[stepIndex];
  const isRTL = lang === "ar";
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  // Find the step's target once its tab is showing and laid out
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    setReady(false);
    setRect(null);
    (async () => {
      for (let i = 0; i < MAX_TRIES && !cancelled; i++) {
        await new Promise((r) => setTimeout(r, RETRY_MS));
        for (const ref of targetsFor(step.id)) {
          const m = await measure(ref);
          const onScreen = m && m.width > 0 && m.height > 0 && m.y < winH && m.y + m.height > 0;
          if (onScreen && !cancelled) {
            setRect(m);
            setReady(true);
            return;
          }
        }
      }
      // Target not visible (e.g. scrolled away): show the tip without a spotlight
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [active, stepIndex, winW, winH]);

  if (!active) return null;

  const hole = rect && {
    x: Math.max(0, rect.x - PAD),
    y: Math.max(0, rect.y + offsetY - PAD),
    w: Math.min(box.w, rect.width + PAD * 2),
    h: rect.height + PAD * 2,
  };

  // Put the tip below the target if it's in the top half, otherwise above it
  const cardWidth = Math.min(box.w - 32, 420);
  const cardLeft = (box.w - cardWidth) / 2;
  const cardPos = !hole
    ? { top: box.h / 2 - 110 }
    : hole.y + hole.h / 2 < box.h / 2
      ? { top: hole.y + hole.h + 12 }
      : { bottom: box.h - hole.y + 12 };
  const onLayout = (e: LayoutChangeEvent) =>
    setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <Modal visible transparent animationType="fade" onRequestClose={finish}>
      {/* Physical (left/top) positioning regardless of app language */}
      <View style={[StyleSheet.absoluteFill, { direction: "ltr" }]} onLayout={onLayout}>
        {hole ? (
          <>
            <View style={[styles.dim, { left: 0, top: 0, width: box.w, height: hole.y }]} />
            <View style={[styles.dim, { left: 0, top: hole.y + hole.h, width: box.w, bottom: 0 }]} />
            <View style={[styles.dim, { left: 0, top: hole.y, width: hole.x, height: hole.h }]} />
            <View style={[styles.dim, { left: hole.x + hole.w, top: hole.y, right: 0, height: hole.h }]} />
            <View
              pointerEvents="none"
              style={[styles.ring, { left: hole.x, top: hole.y, width: hole.w, height: hole.h, borderColor: tint }]}
            />
          </>
        ) : (
          <View style={[styles.dim, StyleSheet.absoluteFill]} />
        )}

        {ready && (
          <View
            accessibilityViewIsModal
            style={[
              styles.card,
              { backgroundColor: card, width: cardWidth, left: cardLeft, direction: isRTL ? "rtl" : "ltr" },
              cardPos,
            ]}
          >
            <Text style={[styles.counter, { color: tint }]}>
              {t("tourStepOf", { n: stepIndex + 1, total: TOUR_STEPS.length })}
            </Text>
            <Text style={[styles.title, { color: text }]} accessibilityRole="header">
              {t(step.titleKey)}
            </Text>
            <Text style={[styles.body, { color: muted }]}>
              {t(Platform.OS === "web" && step.webBodyKey ? step.webBodyKey : step.bodyKey)}
            </Text>

            <View style={styles.actions}>
              <Pressable onPress={finish} hitSlop={8} accessibilityRole="button" style={styles.textBtn}>
                <Text style={[styles.textBtnLabel, { color: muted }]}>{t("tourSkip")}</Text>
              </Pressable>
              <View style={styles.actionsEnd}>
                {stepIndex > 0 && (
                  <Pressable onPress={back} hitSlop={8} accessibilityRole="button" style={styles.textBtn}>
                    <Text style={[styles.textBtnLabel, { color: text }]}>{t("tourBack")}</Text>
                  </Pressable>
                )}
                <GradientButton
                  label={isLast ? t("tourDone") : t("tourNext")}
                  onPress={next}
                  colors={G.tealCyan}
                  style={styles.nextBtn}
                  textStyle={styles.nextBtnText}
                />
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { position: "absolute", backgroundColor: DIM },
  ring: { position: "absolute", borderWidth: 2, borderRadius: 14 },
  card: {
    position: "absolute",
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  counter: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, marginBottom: 6 },
  title: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 6 },
  body: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 },
  actionsEnd: { flexDirection: "row", alignItems: "center", gap: 12 },
  textBtn: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  textBtnLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  nextBtn: { borderRadius: 10, paddingVertical: 10, paddingHorizontal: 20, minHeight: 44 },
  nextBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});

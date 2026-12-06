import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { View } from "react-native";
import { TranslationKey } from "@/constants/translations";

// Set once the tour has been finished or skipped, so it only auto-starts once
export const TOUR_DONE_KEY = "@zakkit_tour_done";

export type TourStepId = "prices" | "sections" | "people" | "summary" | "close" | "log" | "menu" | "backup";

export interface TourStep {
  id: TourStepId;
  // Tab to show before spotlighting the target
  route: "/" | "/overview" | "/payments";
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  // Replaces bodyKey on web, where the wording differs
  webBodyKey?: TranslationKey;
}

export const TOUR_STEPS: TourStep[] = [
  { id: "prices", route: "/", titleKey: "tourPricesTitle", bodyKey: "tourPricesBody" },
  { id: "sections", route: "/", titleKey: "tourAssetsTitle", bodyKey: "tourAssetsBody" },
  { id: "summary", route: "/overview", titleKey: "tourSummaryTitle", bodyKey: "tourSummaryBody" },
  { id: "close", route: "/overview", titleKey: "tourCloseTitle", bodyKey: "tourCloseBody" },
  { id: "log", route: "/payments", titleKey: "tourLogTitle", bodyKey: "tourLogBody" },
  { id: "people", route: "/payments", titleKey: "tourPeopleTitle", bodyKey: "tourPeopleBody" },
  { id: "menu", route: "/payments", titleKey: "tourMenuTitle", bodyKey: "tourMenuBody" },
  {
    id: "backup",
    route: "/payments",
    titleKey: "tourBackupTitle",
    bodyKey: "tourBackupBody",
    webBodyKey: "tourBackupBodyWeb",
  },
];

interface TourContextValue {
  active: boolean;
  stepIndex: number;
  // Register a view as the target for a step; returns an unregister function.
  // Several views may share an id (e.g. each tab has its own header).
  register: (id: TourStepId, ref: React.RefObject<View | null>) => () => void;
  targetsFor: (id: TourStepId) => React.RefObject<View | null>[];
  start: () => void;
  next: () => void;
  back: () => void;
  finish: () => void;
}

const TourContext = createContext<TourContextValue | null>(null);

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const targets = useRef(new Map<TourStepId, Set<React.RefObject<View | null>>>());

  const register = useCallback((id: TourStepId, ref: React.RefObject<View | null>) => {
    const set = targets.current.get(id) ?? new Set();
    set.add(ref);
    targets.current.set(id, set);
    return () => {
      targets.current.get(id)?.delete(ref);
    };
  }, []);

  const targetsFor = useCallback((id: TourStepId) => [...(targets.current.get(id) ?? [])], []);

  const goTo = (index: number) => {
    setStepIndex(index);
    router.navigate(TOUR_STEPS[index].route);
  };

  const start = () => {
    setActive(true);
    goTo(0);
  };

  const finish = () => {
    setActive(false);
    AsyncStorage.setItem(TOUR_DONE_KEY, "1");
  };

  const next = () => (stepIndex < TOUR_STEPS.length - 1 ? goTo(stepIndex + 1) : finish());
  const back = () => stepIndex > 0 && goTo(stepIndex - 1);

  return (
    <TourContext.Provider value={{ active, stepIndex, register, targetsFor, start, next, back, finish }}>
      {children}
    </TourContext.Provider>
  );
}

export function useTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used within TourProvider");
  return ctx;
}

import { TourStepId, useTour } from "@/context/TourContext";
import React, { useEffect, useRef } from "react";
import { StyleProp, View, ViewStyle } from "react-native";

interface Props {
  // One step, or several steps that spotlight the same view
  id: TourStepId | TourStepId[];
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

// Marks its children as the part of the screen a tour step spotlights.
export default function TourTarget({ id, style, children }: Props) {
  const ref = useRef<View>(null);
  const { register } = useTour();

  const ids = Array.isArray(id) ? id : [id];
  const key = ids.join(",");
  useEffect(() => {
    const unregister = ids.map((i) => register(i, ref));
    return () => unregister.forEach((u) => u());
  }, [key, register]);

  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

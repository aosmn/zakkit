import { TourStepId, useTour } from "@/context/TourContext";
import React, { useEffect, useRef } from "react";
import { StyleProp, View, ViewStyle } from "react-native";

interface Props {
  id: TourStepId;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

// Marks its children as the part of the screen a tour step spotlights.
export default function TourTarget({ id, style, children }: Props) {
  const ref = useRef<View>(null);
  const { register } = useTour();

  useEffect(() => register(id, ref), [id, register]);

  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

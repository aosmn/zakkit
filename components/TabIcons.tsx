import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

// Outline tab icons, drawn from the same paths as the design canvas
type Props = { name: "assets" | "zakah" | "payments"; color: string; size?: number };

export default function TabIcon({ name, color, size = 22 }: Props) {
  const common = {
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "assets" && <Path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" {...common} />}
      {name === "zakah" && (
        <>
          <Rect x={4} y={2} width={16} height={20} rx={2} {...common} />
          <Path d="M8 6h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" {...common} />
        </>
      )}
      {name === "payments" && (
        <>
          <Circle cx={12} cy={12} r={10} {...common} />
          <Path d="M8 12l3 3 5-6" {...common} />
        </>
      )}
    </Svg>
  );
}

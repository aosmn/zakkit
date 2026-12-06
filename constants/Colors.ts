// const tintColorLight = '#0D9488'; // teal-600
// const tintColorDark  = '#14B8A6'; // teal-400
const tintColorLight = "#2DAEBF"; // icon blue-teal
const tintColorDark = "#3EC6D8"; // lighter for dark mode

export default {
  light: {
    text: "#111827", // gray-900
    background: "#F9FAFB", // gray-50
    tint: tintColorLight,
    tabIconDefault: "#6B7280", // gray-500
    tabIconSelected: tintColorLight,
    success: "#10B981", // emerald-500
    danger: "#EF4444",
    warning: "#F59E0B",
    muted: "#6B7280", // gray-500
    card: "#FFFFFF",
    border: "#F3F4F6", // gray-100
    chrome: "#FFFFFF",
    chromeText: "#111827",
  },
  dark: {
    text: "#F1F5F9", // slate-100
    background: "#0F172A", // slate-900
    tint: tintColorDark,
    tabIconDefault: "#94A3B8", // slate-400
    tabIconSelected: tintColorDark,
    success: "#10B981",
    danger: "#F87171",
    warning: "#FBBF24",
    muted: "#94A3B8", // slate-400
    card: "#1E293B", // slate-800
    border: "#334155", // slate-700
    chrome: "#0F172A",
    chromeText: "#F1F5F9",
  },
};

// Accent colours for text and icons on the page background, chosen per theme so
// they keep at least 4.5:1 contrast (the lighter dark-mode shades fail on white)
export const Accents = {
  light: {
    link: "#0E7490",
    amber: "#B45309",
    cyan: "#0E7490",
    gold: "#8C6F35",
    silver: "#64748B",
    emerald: "#047857",
    divider: "rgba(0,0,0,0.08)",
    pressed: "rgba(0,0,0,0.04)",
    selected: "rgba(14,116,144,0.10)",
  },
  dark: {
    link: "#3EC6D8",
    amber: "#F59E0B",
    cyan: "#22D3EE",
    gold: "#D4A95A",
    silver: "#CBD5E1",
    emerald: "#34D399",
    divider: "rgba(255,255,255,0.08)",
    pressed: "rgba(255,255,255,0.05)",
    selected: "rgba(62,198,216,0.12)",
  },
};

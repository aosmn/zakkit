export type Gradient = [string, string];

export const G = {
  teal: ["#136e7a", "#188694"] as Gradient, // icon navy → icon teal
  tealDeep: ["#0d3c42", "#156c77"] as Gradient, // icon navy → icon teal
  tealCyan: ["#0E7490", "#06B6D4"] as Gradient, // vibrant teal → cyan (light mode)
  tealCyanDark: ["#164E63", "#0891B2"] as Gradient, // deep cyan-900 → cyan-600 (dark mode)
  tealGrand: ["#0F766E", "#0D9488"] as Gradient, // overview grand total
  tealDark: ["#0D3347", "#111827"] as Gradient, // overview total rows
  subtotal: ["#1E293B", "#164E63"] as Gradient, // group subtotals — slate-800 → cyan-900
  cyan: ["#0891B2", "#06B6D4"] as Gradient,
  cyanDeep: ["#0E7490", "#0891B2"] as Gradient,
  emerald: ["#059669", "#10B981"] as Gradient,
  red: ["#DC2626", "#EF4444"] as Gradient,
  lime: ["#65A30D", "#84CC16"] as Gradient,
  amber: ["#D97706", "#F59E0B"] as Gradient,
  amberDark: ["#1E293B", "#6B4E22"] as Gradient, // slate-800 → muted amber (dark mode pending total)
  pink: ["#DB2777", "#EC4899"] as Gradient,
  gold: ["#FBBF24", "#F59E0B"] as Gradient,
  goldDark: ["#A0803F", "#7A6030"] as Gradient, // muted antique gold (dark mode)
  silver: ["#D1D5DB", "#9CA3AF"] as Gradient,
  silverDark: ["#64748B", "#475569"] as Gradient,
  silverAlt: ["#9CA3AF", "#6B7280"] as Gradient, // silver empty state
  indigo: ["#4F46E5", "#6366F1"] as Gradient, // cash breakdown card
  limeCyan: ["#84CC16", "#38CCDE"] as Gradient,
  limeCyanDeep: ["#3F6212", "#155E75"] as Gradient, // deep lime-800 → cyan-800
  danger: ["#EF4444", "#DC2626"] as Gradient,
  disabled: ["#a4a9b0", "#9CA3AF"] as Gradient,
};

// Ordered palette for deterministic currency icon colour assignment
export const CURRENCY_GRADIENTS: Gradient[] = [
  G.teal,
  G.cyan,
  G.cyanDeep,
  G.tealCyan,
  G.emerald,
];

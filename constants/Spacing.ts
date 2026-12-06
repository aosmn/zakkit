// Spacing scale. Every screen uses BLOCK_GAP between its blocks (callouts,
// switchers, buttons, sections) so the layout reads as one rhythm.
export const S = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const BLOCK_GAP = S.lg;
export const PAGE_PADDING = S.lg;

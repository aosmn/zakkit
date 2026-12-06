import { useCallback, useEffect, useState } from "react";
import { BackHandler } from "react-native";

// Multi-select state for a list: long-press an item to start selecting, tap
// items to add or remove them. Android's back button leaves selection mode.
export function useSelection() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const active = selected.size > 0;

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback((ids: string[]) => setSelected(new Set(ids)), []);
  const clear = useCallback(() => setSelected(new Set()), []);

  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      clear();
      return true;
    });
    return () => sub.remove();
  }, [active, clear]);

  return { selected, active, toggle, selectAll, clear };
}

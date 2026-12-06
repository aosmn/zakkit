import { useColorScheme } from "@/components/useColorScheme";
import { Accents } from "@/constants/Colors";

export function useAccents() {
  return Accents[useColorScheme() === "dark" ? "dark" : "light"];
}

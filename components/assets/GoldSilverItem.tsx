import { useAccents } from "@/components/useAccents";
import ListItem from "@/components/shared/ListItem";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { MetalHolding } from "@/types";
import { formatCurrency, formatPurity, formatWeight } from "@/utils/formatting";
import { goldValue, silverValue } from "@/utils/zakahCalculations";
import { Feather } from "@expo/vector-icons";
import React from "react";

interface Props {
  holding: MetalHolding;
  onPress: () => void;
  last?: boolean;
  onLongPress?: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}

export default function GoldSilverItem({
  holding,
  onPress,
  last,
  onLongPress,
  selectionMode,
  selected,
}: Props) {
  const { state } = useZakah();
  const { lang } = useLanguage();
  const accents = useAccents();
  const {
    goldPricePerGram,
    silverPricePerGram,
    baseCurrency,
    goldPurityPrices,
  } = state.priceSettings;

  const valueBase =
    holding.type === "gold"
      ? goldValue(
          holding,
          goldPricePerGram,
          goldPurityPrices?.[String(holding.purity)],
        )
      : silverValue(holding, silverPricePerGram);

  const color = holding.type === "gold" ? accents.gold : accents.silver;
  const iconName: React.ComponentProps<typeof Feather>["name"] =
    holding.type === "gold" ? "star" : "disc";

  return (
    <ListItem
      icon={{ name: iconName, color }}
      midStart={holding.label}
      bottomStart={`${formatWeight(holding.weightGrams, lang)} · ${formatPurity(holding.purity, holding.purityUnit)}`}
      midEnd={formatCurrency(valueBase, baseCurrency)}
      last={last}
      onPress={onPress}
      onLongPress={onLongPress}
      selectionMode={selectionMode}
      selected={selected}
    />
  );
}

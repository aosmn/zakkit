import ListItem from "@/components/shared/ListItem";
import { useAccents } from "@/components/useAccents";
import { useZakah } from "@/context/ZakahContext";
import { CurrencyHolding } from "@/types";
import { formatCurrency } from "@/utils/formatting";
import { convertToBase } from "@/utils/zakahCalculations";
import React from "react";

interface Props {
  holding: CurrencyHolding;
  onPress: () => void;
  last?: boolean;
  onLongPress?: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}

export default function CurrencyItem({
  holding,
  onPress,
  last,
  onLongPress,
  selectionMode,
  selected,
}: Props) {
  const { state } = useZakah();
  const { baseCurrency } = state.priceSettings;

  const baseValue = convertToBase(
    holding.amount,
    holding.currency,
    baseCurrency,
    state.exchangeRates,
  );
  const accents = useAccents();
  const displayValue =
    holding.currency === baseCurrency
      ? formatCurrency(holding.amount, baseCurrency)
      : formatCurrency(baseValue, baseCurrency);

  return (
    <ListItem
      icon={{ name: "briefcase", color: accents.cyan }}
      midStart={holding.label}
      // The original amount only adds information when it's in another currency
      bottomStart={
        holding.currency === baseCurrency ? undefined : formatCurrency(holding.amount, holding.currency)
      }
      midEnd={displayValue}
      last={last}
      onPress={onPress}
      onLongPress={onLongPress}
      selectionMode={selectionMode}
      selected={selected}
    />
  );
}

import ListItem from "@/components/shared/ListItem";
import { useAccents } from "@/components/useAccents";
import { useLanguage } from "@/context/LanguageContext";
import { ZakahPayment } from "@/types";
import { formatCurrency, formatDate } from "@/utils/formatting";
import React from "react";

interface Props {
  payment: ZakahPayment;
  onPress: () => void;
  onLongPress: () => void;
  last?: boolean;
  selectionMode?: boolean;
  selected?: boolean;
}

export default function PaymentItem({
  payment,
  onPress,
  onLongPress,
  last,
  selectionMode,
  selected,
}: Props) {
  const { t, lang } = useLanguage();
  const isPending = payment.status === "pending";
  const accents = useAccents();
  const color = isPending ? accents.amber : accents.link;
  const date = formatDate(payment.paidAt, lang);

  return (
    <ListItem
      dot={{ color, label: isPending ? t("statusPending") : t("statusCompleted") }}
      midStart={payment.note || date}
      bottomStart={payment.note ? date : undefined}
      midEnd={formatCurrency(payment.amountDisplayCurrency, payment.currency)}
      midEndColor={color}
      last={last}
      onPress={onPress}
      onLongPress={onLongPress}
      selectionMode={selectionMode}
      selected={selected}
    />
  );
}

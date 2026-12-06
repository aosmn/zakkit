import { useThemeColor } from "@/components/Themed";
import { useAccents } from "@/components/useAccents";
import AddPaymentModal from "@/components/payments/AddPaymentModal";
import PaymentItem from "@/components/payments/PaymentItem";
import ConfirmDeleteSheet from "@/components/shared/ConfirmDeleteSheet";
import SelectionBar from "@/components/shared/SelectionBar";
import { useSelection } from "@/hooks/useSelection";
import EmptyState from "@/components/shared/EmptyState";
import GradientButton from "@/components/shared/GradientButton";
import GroupHeader from "@/components/shared/GroupHeader";
import TourTarget from "@/components/tour/TourTarget";
import { G } from "@/constants/Gradients";
import { BLOCK_GAP, PAGE_PADDING } from "@/constants/Spacing";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { ZakahPayment } from "@/types";
import { formatCurrency } from "@/utils/formatting";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

// Paid and pending totals in one quiet strip at the top of the list
function TotalsStrip({ paid, pending }: { paid: string; pending?: string }) {
  const { t } = useLanguage();
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const card = useThemeColor({}, "card");
  const border = useThemeColor({}, "border");
  const accents = useAccents();
  // With large text, put each amount under its label so it isn't shrunk to fit
  const stacked = useWindowDimensions().fontScale > 1.3;
  const half = [styles.stripHalf, stacked && styles.stripHalfStacked];
  return (
    <View style={[styles.strip, { backgroundColor: card, borderColor: border }]}>
      <View style={half}>
        <Text style={[styles.stripLabel, { color: muted }]}>{t("paidTotal")}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.stripValue, { color: text }]}>
          {paid}
        </Text>
      </View>
      {pending != null && (
        <>
          <View style={[styles.stripDivider, { backgroundColor: border }]} />
          <View style={half}>
            <View style={styles.stripLabelRow}>
              <View style={[styles.stripDot, { backgroundColor: accents.amber }]} />
              <Text style={[styles.stripLabel, { color: muted }]}>{t("statusPending")}</Text>
            </View>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.stripValue, { color: text }]}>
              {pending}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

export default function PaymentsScreen() {
  const { state, deletePayments, calculation, closedYears } = useZakah();
  const { t } = useLanguage();
  const { baseCurrency } = state.priceSettings;
  const bg = useThemeColor({}, "background");
  const muted = useThemeColor({}, "muted");

  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState<ZakahPayment | undefined>();
  // Long-press a payment to start selecting; delete the selection together
  const selection = useSelection();
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  useEffect(() => selection.clear(), [state]);

  function deleteSelected() {
    deletePayments([...selection.selected]);
    setConfirmBulkDelete(false);
    selection.clear();
  }

  function openEdit(payment: ZakahPayment) {
    setEditingPayment(payment);
    setShowModal(true);
  }

  function handleClose() {
    setShowModal(false);
    setEditingPayment(undefined);
  }

  // Newest first within each group
  const byDate = [...state.payments].sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  const pendingPayments = byDate.filter((p) => p.status === "pending");
  const completedPayments = byDate.filter((p) => !p.status || p.status === "completed");

  const pendingTotal = pendingPayments.reduce((sum, p) => sum + p.amountBaseCurrency, 0);

  const hasAny = state.payments.length > 0;

  function renderPayment(item: ZakahPayment, i: number, list: ZakahPayment[]) {
    return (
      <PaymentItem
        key={item.id}
        payment={item}
        last={i === list.length - 1}
        onPress={() => (selection.active ? selection.toggle(item.id) : openEdit(item))}
        onLongPress={() => selection.toggle(item.id)}
        selectionMode={selection.active}
        selected={selection.selected.has(item.id)}
      />
    );
  }

  return (
    <View style={[styles.safe, { backgroundColor: bg }]}>
      <View style={styles.pageWrap}>
        <View style={styles.top}>
          {/* The tab already names the screen; say which year once there are past years */}
          {closedYears.length > 0 && (
            <Text style={[styles.desc, { color: muted }]}>{t("currentYearPayments")}</Text>
          )}

          {hasAny && (
            <TotalsStrip
              paid={formatCurrency(calculation.totalPaidBaseCurrency, baseCurrency)}
              pending={pendingPayments.length > 0 ? formatCurrency(pendingTotal, baseCurrency) : undefined}
            />
          )}

          <TourTarget id="log">
            <GradientButton
              label={t("logPayment")}
              onPress={() => {
                setEditingPayment(undefined);
                setShowModal(true);
              }}
              colors={G.tealCyan}
              style={styles.addBtn}
              textStyle={styles.addBtnText}
            />
          </TourTarget>
        </View>

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {!hasAny && (
            // Group headers bring their own top margin; the empty card needs one too
            <View style={styles.empty}>
              <EmptyState
                message={t("noPayments")}
                gradient={G.silverAlt}
                icon="check-circle"
              />
            </View>
          )}

          {pendingPayments.length > 0 && (
            <>
              <GroupHeader label={t("pendingPayments")} />
              {pendingPayments.map(renderPayment)}
            </>
          )}

          {completedPayments.length > 0 && (
            <>
              <GroupHeader label={t("completedPayments")} />
              {completedPayments.map(renderPayment)}
            </>
          )}
        </ScrollView>
      </View>

      <AddPaymentModal
        visible={showModal}
        editing={editingPayment}
        onClose={handleClose}
      />

      {selection.active && (
        <View style={styles.selectionWrap}>
          <SelectionBar
            count={selection.selected.size}
            total={state.payments.length}
            onSelectAll={() => selection.selectAll(state.payments.map((p) => p.id))}
            onDelete={() => setConfirmBulkDelete(true)}
            onCancel={selection.clear}
          />
        </View>
      )}

      <ConfirmDeleteSheet
        visible={confirmBulkDelete}
        itemName={t("selectedItems", { n: selection.selected.size })}
        onConfirm={deleteSelected}
        onCancel={() => setConfirmBulkDelete(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  selectionWrap: { position: "absolute", top: 0, left: 0, right: 0, maxWidth: 860, width: "100%", alignSelf: "center" },
  pageWrap: {
    flex: 1,
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  top: { paddingHorizontal: PAGE_PADDING, paddingTop: 12, gap: BLOCK_GAP },
  desc: { fontSize: 13, fontFamily: "Inter_400Regular" },
  strip: { flexDirection: "row", borderRadius: 12, borderWidth: 1 },
  stripHalf: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  stripHalfStacked: { flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: 2 },
  stripDivider: { width: 1 },
  stripLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  stripDot: { width: 6, height: 6, borderRadius: 3 },
  stripLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  stripValue: { fontSize: 16, fontFamily: "Inter_700Bold", flexShrink: 1 },
  addBtn: { minHeight: 48, paddingVertical: 12, borderRadius: 12 },
  addBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  list: { paddingHorizontal: PAGE_PADDING, paddingBottom: 100 },
  empty: { marginTop: BLOCK_GAP },
});

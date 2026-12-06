import { useThemeColor } from "@/components/Themed";
import AddPaymentModal from "@/components/payments/AddPaymentModal";
import PaymentItem from "@/components/payments/PaymentItem";
import ConfirmDeleteSheet from "@/components/shared/ConfirmDeleteSheet";
import SelectionBar from "@/components/shared/SelectionBar";
import { useSelection } from "@/hooks/useSelection";
import EmptyState from "@/components/shared/EmptyState";
import GradientButton from "@/components/shared/GradientButton";
import GroupTotalRow from "@/components/shared/GroupTotalRow";
import TourTarget from "@/components/tour/TourTarget";
import { G } from "@/constants/Gradients";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { ZakahPayment } from "@/types";
import { formatCurrency } from "@/utils/formatting";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function GroupHeader({ label }: { label: string }) {
  const muted = useThemeColor({}, "muted");
  const border = useThemeColor({}, "border");
  return (
    <View style={styles.groupHeaderRow}>
      <Text style={[styles.groupHeaderText, { color: muted }]}>{label}</Text>
      <View style={[styles.groupHeaderLine, { backgroundColor: border }]} />
    </View>
  );
}

export default function PaymentsScreen() {
  const { state, deletePayments, calculation, closedYears } = useZakah();
  const { t } = useLanguage();
  const { baseCurrency } = state.priceSettings;
  const bg = useThemeColor({}, "background");
  const text = useThemeColor({}, "text");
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

  const pendingPayments = state.payments.filter((p) => p.status === "pending");
  const completedPayments = state.payments.filter((p) => !p.status || p.status === "completed");

  const pendingTotal = pendingPayments.reduce((sum, p) => sum + p.amountBaseCurrency, 0);

  const hasAny = state.payments.length > 0;

  return (
    <SafeAreaView edges={["top"]} style={[styles.safe, { backgroundColor: bg }]}>
      <View style={styles.pageWrap}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: text }]}>{t("tabPayments")}</Text>
          <Text style={[styles.headerDesc, { color: muted }]}>{closedYears.length > 0 ? t("currentYearPayments") : t("paymentsDesc")}</Text>
        </View>

        <TourTarget id="log" style={styles.addBtnWrap}>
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

        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {!hasAny && (
            <EmptyState
              message={t("noPayments")}
              gradient={G.silverAlt}
              icon="check-circle"
            />
          )}

          {/* Pending section */}
          {pendingPayments.length > 0 && (
            <>
              <GroupHeader label={t("pendingPayments")} />
              {pendingPayments.map((item) => (
                <PaymentItem
                  key={item.id}
                  payment={item}
                  onPress={() => (selection.active ? selection.toggle(item.id) : openEdit(item))}
                  onLongPress={() => selection.toggle(item.id)}
                  selectionMode={selection.active}
                  selected={selection.selected.has(item.id)}
                />
              ))}
              <GroupTotalRow
                label={t("pendingTotal")}
                value={formatCurrency(pendingTotal, baseCurrency)}
                iconName="clock"
                gradient={G.subtotal}
                iconGradient={G.amber}
                dividerTop={false}
                dividerBottom={completedPayments.length > 0}
              />
            </>
          )}

          {/* Completed section */}
          {completedPayments.length > 0 && (
            <>
              <GroupHeader label={t("completedPayments")} />
              {completedPayments.map((item) => (
                <PaymentItem
                  key={item.id}
                  payment={item}
                  onPress={() => (selection.active ? selection.toggle(item.id) : openEdit(item))}
                  onLongPress={() => selection.toggle(item.id)}
                  selectionMode={selection.active}
                  selected={selection.selected.has(item.id)}
                />
              ))}
              <GroupTotalRow
                label={t("totalPaid")}
                value={formatCurrency(calculation.totalPaidBaseCurrency, baseCurrency)}
                iconName="credit-card"
                gradient={G.subtotal}
                dividerTop={false}
              />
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
    </SafeAreaView>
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  headerDesc: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtnWrap: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 16,
  },
  addBtn: {
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  addBtnText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  list: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 8,
  },
  groupHeaderText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginRight: 8,
    letterSpacing: 0.5,
  },
  groupHeaderLine: { flex: 1, height: 1 },
});

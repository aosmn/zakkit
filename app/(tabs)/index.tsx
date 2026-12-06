import { useColorScheme } from "@/components/useColorScheme";
import { cardShadow, useThemeColor } from "@/components/Themed";
import AddCurrencyModal from "@/components/assets/AddCurrencyModal";
import AddMetalModal from "@/components/assets/AddMetalModal";
import CurrencyItem from "@/components/assets/CurrencyItem";
import GoldSilverItem from "@/components/assets/GoldSilverItem";
import ConfirmDeleteSheet from "@/components/shared/ConfirmDeleteSheet";
import SelectionBar from "@/components/shared/SelectionBar";
import { useSelection } from "@/hooks/useSelection";
import GradientButton from "@/components/shared/GradientButton";
import GroupByToggle from "@/components/shared/GroupByToggle";
import GroupHeader from "@/components/shared/GroupHeader";
import GroupTotalRow from "@/components/shared/GroupTotalRow";
import PricesCallout from "@/components/shared/PricesCallout";
import TourTarget from "@/components/tour/TourTarget";
import { G } from "@/constants/Gradients";
import { BLOCK_GAP, PAGE_PADDING } from "@/constants/Spacing";
import { useLanguage } from "@/context/LanguageContext";
import { useZakah } from "@/context/ZakahContext";
import { CurrencyHolding, MetalHolding } from "@/types";
import { formatCurrency, formatPurity, formatWeight } from "@/utils/formatting";
import {
  convertToBase,
  goldValue,
  silverValue,
  ZAKAH_RATE,
} from "@/utils/zakahCalculations";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type BalancesGroupMode = null | "currency" | "label";
type AssetTab = "balances" | "gold" | "silver";

function SectionEmptyCard({
  gradient,
  icon,
  title,
  description,
  btnLabel,
  onPress,
}: {
  gradient: [string, string];
  icon: React.ComponentProps<typeof Feather>["name"];
  title: string;
  description: string;
  btnLabel: string;
  onPress: () => void;
}) {
  const card = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  return (
    <View style={[styles.emptyCard, { backgroundColor: card }, cardShadow]}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.emptyIconWrap,
          {
            shadowColor: gradient[0],
            shadowOpacity: 0.35,
            shadowRadius: 14,
            shadowOffset: { width: 0, height: 6 },
            elevation: 8,
          },
        ]}
      >
        <Feather name={icon} size={32} color="#fff" />
      </LinearGradient>
      <Text style={[styles.emptyTitle, { color: text }]}>{title}</Text>
      <Text style={[styles.emptyDesc, { color: muted }]}>{description}</Text>
      <GradientButton
        label={btnLabel}
        onPress={onPress}
        colors={gradient}
        style={styles.emptyBtn}
        textStyle={styles.emptyBtnText}
      />
    </View>
  );
}

export default function AssetsScreen() {
  const {
    state,
    deleteCurrencyHoldings,
    deleteMetalHoldings,
  } = useZakah();
  const { t, lang } = useLanguage();
  const bg = useThemeColor({}, "background");
  const card = useThemeColor({}, "card");
  const text = useThemeColor({}, "text");
  const muted = useThemeColor({}, "muted");
  const isDark = useColorScheme() === "dark";
  const goldGradient = G.gold;
  // Deeper start so the white label passes contrast
  const goldButtonGradient: [string, string] = ["#8C6F35", G.gold[1]];
  const silverGradient = isDark ? G.silverDark : G.silverAlt;

  // Modals
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<
    CurrencyHolding | undefined
  >();
  const [showMetalModal, setShowMetalModal] = useState(false);
  const [metalModalType, setMetalModalType] = useState<"gold" | "silver">(
    "gold",
  );
  const [editingMetal, setEditingMetal] = useState<MetalHolding | undefined>();

  // Tabs & grouping
  const [activeTab, setActiveTab] = useState<AssetTab>("balances");

  // Multi-select within the current section; switching section or person clears it
  const selection = useSelection();
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  useEffect(() => selection.clear(), [activeTab, state]);
  const [balancesGroupMode, setBalancesGroupMode] =
    useState<BalancesGroupMode>("currency");
  // Where the section switcher sits in the scroll content, and whether it's scrolled past the top
  const tabBarY = useRef(0);
  const [tabBarPinned, setTabBarPinned] = useState(false);

  function openAddGold() {
    setMetalModalType("gold");
    setEditingMetal(undefined);
    setShowMetalModal(true);
  }
  function openAddSilver() {
    setMetalModalType("silver");
    setEditingMetal(undefined);
    setShowMetalModal(true);
  }
  function openEditMetal(h: MetalHolding) {
    setEditingMetal(h);
    setMetalModalType(h.type);
    setShowMetalModal(true);
  }

  function toggleBalancesGroup(mode: "currency" | "label") {
    setBalancesGroupMode((prev) => (prev === mode ? null : mode));
  }

  const sortedBalances = [...state.currencyHoldings].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
  const sortedGold = state.metalHoldings
    .filter((h) => h.type === "gold")
    .sort((a, b) => a.label.localeCompare(b.label));
  const sortedSilver = state.metalHoldings
    .filter((h) => h.type === "silver")
    .sort((a, b) => a.label.localeCompare(b.label));

  function groupBy<T>(
    items: T[],
    key: (item: T) => string,
  ): { groupKey: string; items: T[] }[] {
    const map = new Map<string, T[]>();
    for (const item of items) {
      const k = key(item);
      const arr = map.get(k) ?? [];
      arr.push(item);
      map.set(k, arr);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([groupKey, items]) => ({ groupKey, items }));
  }

  function renderCurrencyItem(h: CurrencyHolding, i: number, list: CurrencyHolding[]) {
    return (
      <CurrencyItem
        key={h.id}
        holding={h}
        last={i === list.length - 1}
        onPress={() => {
          if (selection.active) return selection.toggle(h.id);
          setEditingCurrency(h);
          setShowCurrencyModal(true);
        }}
        onLongPress={() => selection.toggle(h.id)}
        selectionMode={selection.active}
        selected={selection.selected.has(h.id)}
      />
    );
  }

  function renderMetalItem(h: MetalHolding, i: number, list: MetalHolding[]) {
    return (
      <GoldSilverItem
        key={h.id}
        holding={h}
        last={i === list.length - 1}
        onPress={() => (selection.active ? selection.toggle(h.id) : openEditMetal(h))}
        onLongPress={() => selection.toggle(h.id)}
        selectionMode={selection.active}
        selected={selection.selected.has(h.id)}
      />
    );
  }

  const {
    baseCurrency,
    goldPricePerGram,
    silverPricePerGram,
    goldPurityPrices,
  } = state.priceSettings;
  const { exchangeRates } = state;

  const currenciesTotalBase = sortedBalances.reduce(
    (s, h) =>
      s + convertToBase(h.amount, h.currency, baseCurrency, exchangeRates),
    0,
  );
  const goldTotalValue = sortedGold.reduce(
    (s, h) =>
      s + goldValue(h, goldPricePerGram, goldPurityPrices?.[String(h.purity)]),
    0,
  );
  const goldPureTotalWeight = sortedGold.reduce((s, h) => {
    const purityFraction =
      h.purityUnit === "karats" ? h.purity / 24 : h.purity / 100;
    return s + h.weightGrams * purityFraction;
  }, 0);
  const silverTotalValue = sortedSilver.reduce(
    (s, h) => s + silverValue(h, silverPricePerGram),
    0,
  );
  const silverPureTotalWeight = sortedSilver.reduce((s, h) => {
    const purityFraction =
      h.purityUnit === "karats" ? h.purity / 24 : h.purity / 100;
    return s + h.weightGrams * purityFraction;
  }, 0);

  function renderBalancesItems() {
    if (balancesGroupMode === "currency") {
      return groupBy(sortedBalances, (h) => h.currency).map(
        ({ groupKey: currency, items }) => {
          const totalAmount = items.reduce((s, h) => s + h.amount, 0);
          const totalBase = items.reduce(
            (s, h) =>
              s +
              convertToBase(h.amount, h.currency, baseCurrency, exchangeRates),
            0,
          );
          return (
            <View key={currency}>
              <GroupHeader label={currency} />
              {items.map(renderCurrencyItem)}
              {items.length > 1 && (
                <GroupTotalRow
                  label={`${t("subtotal")} (${currency})`}
                  value={formatCurrency(totalAmount, currency)}
                  rightSub={
                    currency !== baseCurrency
                      ? formatCurrency(totalBase, baseCurrency)
                      : undefined
                  }
                  zakah={`${t("zakahColon")} ${formatCurrency(totalAmount * ZAKAH_RATE, currency)}`}
                />
              )}
            </View>
          );
        },
      );
    }
    if (balancesGroupMode === "label") {
      return groupBy(sortedBalances, (h) => h.label).map(
        ({ groupKey: label, items }) => {
          const totalBase = items.reduce(
            (s, h) =>
              s +
              convertToBase(h.amount, h.currency, baseCurrency, exchangeRates),
            0,
          );
          return (
            <View key={label}>
              <GroupHeader label={label} />
              {items.map(renderCurrencyItem)}
              {items.length > 1 && (
                <GroupTotalRow
                  label={`${t("subtotal")} (${label})`}
                  value={formatCurrency(totalBase, baseCurrency)}
                  zakah={`${t("zakahColon")} ${formatCurrency(totalBase * ZAKAH_RATE, baseCurrency)}`}
                />
              )}
            </View>
          );
        },
      );
    }
    return sortedBalances.map(renderCurrencyItem);
  }

  function renderBalancesContent() {
    return (
      <>
        {sortedBalances.length > 0 && (
          <GradientButton
            label={t("addBalanceItem")}
            onPress={() => {
              setEditingCurrency(undefined);
              setShowCurrencyModal(true);
            }}
            colors={G.tealCyan}
            style={styles.addBtnFull}
            textStyle={styles.addBtnText}
          />
        )}

        {/* Grouping control */}
        {sortedBalances.length > 0 && (
          <GroupByToggle value={balancesGroupMode} onChange={toggleBalancesGroup} />
        )}

        {sortedBalances.length === 0 ? (
          <SectionEmptyCard
            gradient={G.tealCyan}
            icon="credit-card"
            title={t("emptyBalancesTitle")}
            description={t("emptyBalancesDesc")}
            btnLabel={t("addBalanceItem")}
            onPress={() => {
              setEditingCurrency(undefined);
              setShowCurrencyModal(true);
            }}
          />
        ) : (
          <>
            {renderBalancesItems()}
            <GroupTotalRow
              label={t("total")}
              value={formatCurrency(currenciesTotalBase, baseCurrency)}
              zakah={`${t("zakahColon")} ${formatCurrency(currenciesTotalBase * ZAKAH_RATE, baseCurrency)}`}
              variant="total"
            />
          </>
        )}
      </>
    );
  }

  function renderGoldContent() {
    return (
      <>
        {sortedGold.length > 0 && (
          <GradientButton
            label={t("addGoldItem")}
            onPress={openAddGold}
            colors={goldButtonGradient}
            style={styles.addBtnFull}
            textStyle={styles.addBtnText}
          />
        )}

        {sortedGold.length === 0 ? (
          <SectionEmptyCard
            gradient={goldGradient}
            icon="star"
            title={t("emptyGoldTitle")}
            description={t("emptyGoldDesc")}
            btnLabel={t("addGoldItem")}
            onPress={openAddGold}
          />
        ) : (
          <>
            {groupBy(sortedGold, (h) =>
              formatPurity(h.purity, h.purityUnit),
            ).map(({ groupKey, items }) => {
              const totalWeight = items.reduce((s, h) => s + h.weightGrams, 0);
              const totalValue = items.reduce(
                (s, h) =>
                  s +
                  goldValue(
                    h,
                    goldPricePerGram,
                    goldPurityPrices?.[String(h.purity)],
                  ),
                0,
              );
              return (
                <View key={groupKey}>
                  <GroupHeader label={groupKey} />
                  {items.map(renderMetalItem)}
                  {items.length > 1 && (
                    <GroupTotalRow
                      label={`${t("subtotal")} (${groupKey})`}
                      sub={formatWeight(totalWeight, lang)}
                      value={formatCurrency(totalValue, baseCurrency)}
                      zakah={`${t("zakahColon")} ${formatWeight(totalWeight * ZAKAH_RATE, lang)}`}
                    />
                  )}
                </View>
              );
            })}
            <GroupTotalRow
              label={t("total")}
              sub={`${formatWeight(goldPureTotalWeight, lang)} ${t("eq24k")}`}
              value={formatCurrency(goldTotalValue, baseCurrency)}
              zakah={`${t("zakahColon")} ${formatWeight(goldPureTotalWeight * ZAKAH_RATE, lang)} ${t("eq24k")}`}
              variant="total"
            />
          </>
        )}
      </>
    );
  }

  function renderSilverContent() {
    return (
      <>
        {sortedSilver.length > 0 && (
          <GradientButton
            label={t("addSilverItem")}
            onPress={openAddSilver}
            colors={silverGradient}
            style={styles.addBtnFull}
            textStyle={styles.addBtnText}
          />
        )}

        {sortedSilver.length === 0 ? (
          <SectionEmptyCard
            gradient={silverGradient}
            icon="disc"
            title={t("emptySilverTitle")}
            description={t("emptySilverDesc")}
            btnLabel={t("addSilverItem")}
            onPress={openAddSilver}
          />
        ) : (
          <>
            {groupBy(sortedSilver, (h) =>
              formatPurity(h.purity, h.purityUnit),
            ).map(({ groupKey, items }) => {
              const totalWeight = items.reduce((s, h) => s + h.weightGrams, 0);
              const totalValue = items.reduce(
                (s, h) => s + silverValue(h, silverPricePerGram),
                0,
              );
              return (
                <View key={groupKey}>
                  <GroupHeader label={groupKey} />
                  {items.map(renderMetalItem)}
                  {items.length > 1 && (
                    <GroupTotalRow
                      label={`${t("subtotal")} (${groupKey})`}
                      sub={formatWeight(totalWeight, lang)}
                      value={formatCurrency(totalValue, baseCurrency)}
                    />
                  )}
                </View>
              );
            })}
            <GroupTotalRow
              label={t("total")}
              sub={formatWeight(silverPureTotalWeight, lang)}
              value={formatCurrency(silverTotalValue, baseCurrency)}
              zakah={`${t("zakahColon")} ${formatCurrency(silverTotalValue * ZAKAH_RATE, baseCurrency)}`}
              variant="total"
            />
          </>
        )}
      </>
    );
  }

  const TAB_CONFIG: {
    key: AssetTab;
    label: string;
    icon: React.ComponentProps<typeof Feather>["name"];
    gradient: [string, string];
  }[] = [
    {
      key: "balances",
      label: t("balances"),
      icon: "credit-card",
      gradient: G.tealCyan,
    },
    { key: "gold", label: t("gold"), icon: "star", gradient: goldGradient },
    { key: "silver", label: t("silver"), icon: "disc", gradient: silverGradient },
  ];

  const sectionIds = (
    activeTab === "balances" ? sortedBalances : activeTab === "gold" ? sortedGold : sortedSilver
  ).map((h) => h.id);

  function deleteSelected() {
    const ids = [...selection.selected];
    if (activeTab === "balances") deleteCurrencyHoldings(ids);
    else deleteMetalHoldings(ids);
    setConfirmBulkDelete(false);
    selection.clear();
  }

  function renderTabBar() {
    return (
      <View
        style={[styles.tabBar, { backgroundColor: card }, cardShadow]}
      >
        {TAB_CONFIG.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.key)}
            >
              {active && (
                <LinearGradient
                  colors={tab.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFillObject}
                />
              )}
              <Feather
                name={tab.icon}
                size={16}
                color={active ? "#fff" : muted}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.tabLabel,
                  { color: active ? "#fff" : muted },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={[styles.safe, { backgroundColor: bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        onScroll={(e) => setTabBarPinned(e.nativeEvent.contentOffset.y >= tabBarY.current)}
        scrollEventThrottle={16}
      >
        {/* Scrolling header: prices callout */}
        <View style={styles.innerTop}>
          <TourTarget id="prices">
            <PricesCallout />
          </TourTarget>
        </View>

        {/* Section switcher. Pinned by the copy below once scrolled to the top */}
        <View
          style={[styles.tabBarWrap, { backgroundColor: bg }]}
          onLayout={(e) => (tabBarY.current = e.nativeEvent.layout.y)}
        >
          <TourTarget id="sections" style={styles.tabBarInner}>
            {renderTabBar()}
          </TourTarget>
        </View>

        {/* Section content */}
        <View style={styles.innerContent}>
          {activeTab === "balances" && renderBalancesContent()}
          {activeTab === "gold" && renderGoldContent()}
          {activeTab === "silver" && renderSilverContent()}
          <View style={styles.spacer} />
        </View>
      </ScrollView>

      {/* Pinned switcher. A plain view rather than a ScrollView sticky header,
          whose buttons stop receiving taps once stuck on Android's new architecture */}
      {tabBarPinned && (
        <View style={[styles.tabBarWrap, styles.tabBarPinned, { backgroundColor: bg }]}>
          <View style={styles.tabBarInner}>{renderTabBar()}</View>
        </View>
      )}

      {selection.active && (
        <View style={styles.selectionWrap}>
          <SelectionBar
            count={selection.selected.size}
            total={sectionIds.length}
            onSelectAll={() => selection.selectAll(sectionIds)}
            onDelete={() => setConfirmBulkDelete(true)}
            onCancel={selection.clear}
          />
        </View>
      )}

      <AddCurrencyModal
        visible={showCurrencyModal}
        editing={editingCurrency}
        onClose={() => setShowCurrencyModal(false)}
      />
      <AddMetalModal
        visible={showMetalModal}
        defaultType={metalModalType}
        editing={editingMetal}
        onClose={() => setShowMetalModal(false)}
      />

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
  scroll: { flexGrow: 1 },
  // Callout block; the switcher's own 8pt band completes the 16pt gap below it
  innerTop: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: 12,
    paddingBottom: BLOCK_GAP - 8,
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  innerContent: {
    paddingHorizontal: PAGE_PADDING,
    paddingTop: BLOCK_GAP - 8,
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  spacer: { height: 90 },

  // Sticky tab bar
  tabBarPinned: { position: "absolute", top: 0, left: 0, right: 0 },
  selectionWrap: { position: "absolute", top: 0, left: 0, right: 0, maxWidth: 860, width: "100%", alignSelf: "center" },
  tabBarWrap: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabBarInner: {
    maxWidth: 860,
    width: "100%",
    alignSelf: "center",
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    overflow: "hidden",
  },
  tabLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", flexShrink: 1 },

  // Add button
  addBtnFull: { minHeight: 48, paddingVertical: 12, borderRadius: 12 },
  addBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },

  // Rich empty state card
  emptyCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginTop: BLOCK_GAP - 8,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyBtn: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignSelf: "stretch",
  },
  emptyBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});

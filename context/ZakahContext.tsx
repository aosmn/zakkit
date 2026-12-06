import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadAppData, saveAppData } from '@/utils/storage';
import { calculateZakah, closeBlocker, CloseBlocker, generateId } from '@/utils/zakahCalculations';
import {
  ClosedZakahYear,
  CurrencyHolding,
  ExchangeRate,
  MetalHolding,
  Person,
  PersonalData,
  PriceSettings,
  StoredAppData,
  ZakahCalculationResult,
  ZakahPayment,
  ZakahState,
} from '@/types';

const DEFAULT_PERSON_ID = generateId();

const DEFAULT_APP_DATA: StoredAppData = {
  version: 2,
  activePerson: DEFAULT_PERSON_ID,
  people: [
    {
      id: DEFAULT_PERSON_ID,
      name: 'Me',
      data: {
        currencyHoldings: [],
        metalHoldings: [],
        payments: [],
      },
    },
  ],
  shared: {
    priceSettings: {
      goldPricePerGram: 95,
      silverPricePerGram: 1.0,
      baseCurrency: 'USD',
      goldPurityPrices: {},
    },
    exchangeRates: [],
  },
};

interface ZakahContextValue {
  state: ZakahState;
  calculation: ZakahCalculationResult;
  isLoaded: boolean;

  addCurrencyHolding: (data: Omit<CurrencyHolding, 'id'>) => void;
  updateCurrencyHolding: (id: string, data: Omit<CurrencyHolding, 'id'>) => void;
  deleteCurrencyHolding: (id: string) => void;
  deleteCurrencyHoldings: (ids: string[]) => void;

  addMetalHolding: (data: Omit<MetalHolding, 'id'>) => void;
  updateMetalHolding: (id: string, data: Omit<MetalHolding, 'id'>) => void;
  deleteMetalHolding: (id: string) => void;
  deleteMetalHoldings: (ids: string[]) => void;

  updatePriceSettings: (data: Partial<PriceSettings>) => void;

  addExchangeRate: (data: Omit<ExchangeRate, 'id'>) => void;
  updateExchangeRate: (id: string, data: Omit<ExchangeRate, 'id'>) => void;
  deleteExchangeRate: (id: string) => void;

  logPayment: (data: Omit<ZakahPayment, 'id'>) => void;
  updatePayment: (id: string, data: Omit<ZakahPayment, 'id'>) => void;
  deletePayment: (id: string) => void;
  deletePayments: (ids: string[]) => void;
  importState: (data: ZakahState) => void;

  // Zakah years
  closedYears: ClosedZakahYear[];
  // Why the open year can't be closed yet, or null if it can
  closeYearBlocker: CloseBlocker | null;
  closeYear: (name: string) => boolean;

  // Multi-person
  people: Person[];
  activePerson: Person;
  switchPerson: (id: string) => void;
  addPerson: (name: string) => void;
  renamePerson: (id: string, name: string) => void;
  deletePerson: (id: string) => void;
  importAppData: (data: StoredAppData) => void;
  // Everything, for backups: all people plus shared prices and rates
  appData: StoredAppData;
}

const ZakahContext = createContext<ZakahContextValue | null>(null);

export function ZakahProvider({ children }: { children: React.ReactNode }) {
  const [appData, setAppData] = useState<StoredAppData>(DEFAULT_APP_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  // False when saved data couldn't be read and no copy could be kept:
  // the app then runs from memory rather than overwrite it.
  const [canSave, setCanSave] = useState(true);

  // Load persisted state on mount
  useEffect(() => {
    loadAppData().then((result) => {
      if (result.status === 'ok') setAppData(result.data);
      if (result.status === 'unreadable') setCanSave(result.canSave);
      setIsLoaded(true);
    });
  }, []);

  // Persist on every change (skip before load)
  useEffect(() => {
    if (!isLoaded || !canSave) return;
    saveAppData(appData);
  }, [appData, isLoaded, canSave]);

  // Derive ZakahState from active person + shared settings
  const active = appData.people.find((p) => p.id === appData.activePerson) ?? appData.people[0];
  const state: ZakahState = useMemo(
    () => ({
      ...active.data,
      priceSettings: appData.shared.priceSettings,
      exchangeRates: appData.shared.exchangeRates,
    }),
    [active.data, appData.shared]
  );

  const calculation = useMemo(() => calculateZakah(state), [state]);

  function mutatePersonData(updater: (prev: PersonalData) => PersonalData) {
    setAppData((prev) => ({
      ...prev,
      people: prev.people.map((p) =>
        p.id === prev.activePerson ? { ...p, data: updater(p.data) } : p
      ),
    }));
  }

  function mutateShared(updater: (prev: StoredAppData['shared']) => StoredAppData['shared']) {
    setAppData((prev) => ({ ...prev, shared: updater(prev.shared) }));
  }

  // Currency holdings
  const addCurrencyHolding = (data: Omit<CurrencyHolding, 'id'>) =>
    mutatePersonData((d) => ({ ...d, currencyHoldings: [...d.currencyHoldings, { id: generateId(), ...data }] }));

  const updateCurrencyHolding = (id: string, data: Omit<CurrencyHolding, 'id'>) =>
    mutatePersonData((d) => ({
      ...d,
      currencyHoldings: d.currencyHoldings.map((h) => (h.id === id ? { id, ...data } : h)),
    }));

  const deleteCurrencyHolding = (id: string) =>
    mutatePersonData((d) => ({ ...d, currencyHoldings: d.currencyHoldings.filter((h) => h.id !== id) }));

  const deleteCurrencyHoldings = (ids: string[]) =>
    mutatePersonData((d) => ({ ...d, currencyHoldings: d.currencyHoldings.filter((h) => !ids.includes(h.id)) }));

  // Metal holdings
  const addMetalHolding = (data: Omit<MetalHolding, 'id'>) =>
    mutatePersonData((d) => ({ ...d, metalHoldings: [...d.metalHoldings, { id: generateId(), ...data }] }));

  const updateMetalHolding = (id: string, data: Omit<MetalHolding, 'id'>) =>
    mutatePersonData((d) => ({
      ...d,
      metalHoldings: d.metalHoldings.map((h) => (h.id === id ? { id, ...data } : h)),
    }));

  const deleteMetalHolding = (id: string) =>
    mutatePersonData((d) => ({ ...d, metalHoldings: d.metalHoldings.filter((h) => h.id !== id) }));

  const deleteMetalHoldings = (ids: string[]) =>
    mutatePersonData((d) => ({ ...d, metalHoldings: d.metalHoldings.filter((h) => !ids.includes(h.id)) }));

  // Price settings
  const updatePriceSettings = (data: Partial<PriceSettings>) =>
    mutateShared((s) => ({ ...s, priceSettings: { ...s.priceSettings, ...data } }));

  // Exchange rates
  const addExchangeRate = (data: Omit<ExchangeRate, 'id'>) =>
    mutateShared((s) => ({ ...s, exchangeRates: [...s.exchangeRates, { id: generateId(), ...data }] }));

  const updateExchangeRate = (id: string, data: Omit<ExchangeRate, 'id'>) =>
    mutateShared((s) => ({
      ...s,
      exchangeRates: s.exchangeRates.map((r) => (r.id === id ? { id, ...data } : r)),
    }));

  const deleteExchangeRate = (id: string) =>
    mutateShared((s) => ({ ...s, exchangeRates: s.exchangeRates.filter((r) => r.id !== id) }));

  // Payments
  const logPayment = (data: Omit<ZakahPayment, 'id'>) =>
    mutatePersonData((d) => ({ ...d, payments: [{ id: generateId(), ...data }, ...d.payments] }));

  const updatePayment = (id: string, data: Omit<ZakahPayment, 'id'>) =>
    mutatePersonData((d) => ({
      ...d,
      payments: d.payments.map((p) => (p.id === id ? { id, ...data } : p)),
    }));

  const deletePayment = (id: string) =>
    mutatePersonData((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) }));

  const deletePayments = (ids: string[]) =>
    mutatePersonData((d) => ({ ...d, payments: d.payments.filter((p) => !ids.includes(p.id)) }));

  // Zakah years
  const closedYears = state.closedYears ?? [];
  const closeYearBlocker = closeBlocker(state.payments, calculation);

  // Freeze the open year's figures and payments, then start a new open year.
  // Allowed only once everything due is paid and nothing is pending.
  const closeYear = (name: string): boolean => {
    if (closeYearBlocker) return false;
    const { baseCurrency, goldPricePerGram, silverPricePerGram } = state.priceSettings;
    const year: ClosedZakahYear = {
      id: generateId(),
      name: name.trim(),
      closedAt: new Date().toISOString(),
      baseCurrency,
      totalWealth: calculation.totalWealthBaseCurrency,
      nisabValue: calculation.nisabValueBaseCurrency,
      isAboveNisab: calculation.isAboveNisab,
      zakahDue: calculation.zakahDueBaseCurrency,
      totalPaid: calculation.totalPaidBaseCurrency,
      overpaid: Math.max(0, calculation.totalPaidBaseCurrency - calculation.zakahDueBaseCurrency),
      goldPricePerGram,
      silverPricePerGram,
      breakdown: { ...calculation.breakdown },
      payments: state.payments,
    };
    mutatePersonData((d) => ({
      ...d,
      payments: [],
      closedYears: [year, ...(d.closedYears ?? [])],
    }));
    return true;
  };

  // Legacy import — replaces active person's data + shared settings
  const importState = (data: ZakahState) => {
    setAppData((prev) => ({
      ...prev,
      people: prev.people.map((p) =>
        p.id === prev.activePerson
          ? {
              ...p,
              data: {
                currencyHoldings: data.currencyHoldings,
                metalHoldings: data.metalHoldings,
                payments: data.payments,
                closedYears: data.closedYears ?? [],
              },
            }
          : p
      ),
      shared: {
        priceSettings: data.priceSettings,
        exchangeRates: data.exchangeRates,
      },
    }));
  };

  // Multi-person actions
  const switchPerson = (id: string) =>
    setAppData((prev) => ({ ...prev, activePerson: id }));

  const addPerson = (name: string) => {
    const id = generateId();
    setAppData((prev) => ({
      ...prev,
      activePerson: id,
      people: [
        ...prev.people,
        { id, name, data: { currencyHoldings: [], metalHoldings: [], payments: [], closedYears: [] } },
      ],
    }));
  };

  const renamePerson = (id: string, name: string) =>
    setAppData((prev) => ({
      ...prev,
      people: prev.people.map((p) => (p.id === id ? { ...p, name } : p)),
    }));

  const deletePerson = (id: string) => {
    setAppData((prev) => {
      if (prev.people.length <= 1) return prev;
      const remaining = prev.people.filter((p) => p.id !== id);
      const nextActive =
        prev.activePerson === id
          ? remaining[0].id
          : prev.activePerson;
      return { ...prev, people: remaining, activePerson: nextActive };
    });
  };

  const importAppData = (data: StoredAppData) => setAppData(data);

  return (
    <ZakahContext.Provider
      value={{
        state,
        appData,
        calculation,
        isLoaded,
        addCurrencyHolding,
        updateCurrencyHolding,
        deleteCurrencyHolding,
        deleteCurrencyHoldings,
        addMetalHolding,
        updateMetalHolding,
        deleteMetalHolding,
        deleteMetalHoldings,
        updatePriceSettings,
        addExchangeRate,
        updateExchangeRate,
        deleteExchangeRate,
        logPayment,
        updatePayment,
        deletePayment,
        deletePayments,
        importState,
        closedYears,
        closeYearBlocker,
        closeYear,
        people: appData.people,
        activePerson: active,
        switchPerson,
        addPerson,
        renamePerson,
        deletePerson,
        importAppData,
      }}>
      {children}
    </ZakahContext.Provider>
  );
}

export function useZakah(): ZakahContextValue {
  const ctx = useContext(ZakahContext);
  if (!ctx) throw new Error('useZakah must be used within ZakahProvider');
  return ctx;
}

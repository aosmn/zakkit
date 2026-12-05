export interface CurrencyHolding {
  id: string;
  label: string;
  currency: string;
  amount: number;
}

export interface MetalHolding {
  id: string;
  label: string;
  type: 'gold' | 'silver';
  weightGrams: number;
  purity: number;
  purityUnit: 'karats' | 'percentage';
}

export interface PriceSettings {
  goldPricePerGram: number;    // 24k base price per gram in base currency
  silverPricePerGram: number;  // per gram in base currency
  baseCurrency: string;
  // Optional per-karat market prices (key = karat as string, e.g. "21").
  // If set, used directly instead of deriving from the 24k base price.
  goldPurityPrices: Record<string, number>;
}

export interface ExchangeRate {
  id: string;
  fromCurrency: string;
  rate: number;
}

export interface ZakahPayment {
  id: string;
  amountBaseCurrency: number;
  currency: string;
  amountDisplayCurrency: number;
  note: string;
  paidAt: string;
  status?: 'pending' | 'completed';
}

// A finished zakah year. Its figures are frozen at the moment it was closed,
// so later changes to holdings, prices or rates don't alter it.
export interface ClosedZakahYear {
  id: string;
  name: string;
  closedAt: string; // ISO date
  baseCurrency: string;
  totalWealth: number;
  nisabValue: number;
  isAboveNisab: boolean;
  zakahDue: number;
  totalPaid: number;
  overpaid: number; // paid beyond what was due; dropped, not carried forward
  goldPricePerGram: number;
  silverPricePerGram: number;
  breakdown: {
    currenciesTotal: number;
    goldTotal: number;
    silverTotal: number;
  };
  payments: ZakahPayment[];
}

export interface ZakahState {
  currencyHoldings: CurrencyHolding[];
  metalHoldings: MetalHolding[];
  priceSettings: PriceSettings;
  exchangeRates: ExchangeRate[];
  // Payments for the open zakah year only
  payments: ZakahPayment[];
  // Optional so older data and backups stay valid
  closedYears?: ClosedZakahYear[];
}

export interface PersonalData {
  currencyHoldings: CurrencyHolding[];
  metalHoldings: MetalHolding[];
  // Payments for the open zakah year only
  payments: ZakahPayment[];
  closedYears?: ClosedZakahYear[];
}

export interface Person {
  id: string;
  name: string;
  data: PersonalData;
}

export interface StoredAppData {
  version: 2;
  activePerson: string;
  people: Person[];
  shared: {
    priceSettings: PriceSettings;
    exchangeRates: ExchangeRate[];
  };
}

export interface ZakahCalculationResult {
  totalWealthBaseCurrency: number;
  nisabValueBaseCurrency: number;
  isAboveNisab: boolean;
  zakahDueBaseCurrency: number;
  totalPaidBaseCurrency: number;
  remainingBaseCurrency: number;
  breakdown: {
    currenciesTotal: number;
    goldTotal: number;
    silverTotal: number;
  };
}

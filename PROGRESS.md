# Zakkit (زكّيت) — Progress Summary

_Formerly ZaKalculator; renamed before the first public release (2026-12-05)._

_Last updated: 2026-12-05, at commit `177288d`. This file doubles as the handoff for new sessions._

## Overview
A Zakah calculator built on Expo Router, targeting Android and Web. Users track assets (currency balances, gold, silver) for one or more people, set prices and exchange rates, log zakah payments, and see what they owe vs. what they've paid.

---

## Zakah Rules Implemented
- **Nisab** = 85g of 24k gold (priced in base currency)
- **Rate** = 2.5% of total wealth if above nisab
- All values normalised to a user-chosen base currency
- Gold values use per-purity custom prices if set, otherwise derived from 24k base price × purity fraction
- Only **completed** payments count towards "paid"; pending payments are excluded (`utils/zakahCalculations.ts`)

---

## Navigation

### First launch
- `app/intro.tsx`: onboarding screen (logo, welcome, tagline, 4 feature cards, "Get Started")
- `app/_layout.tsx` checks AsyncStorage `hasSeenIntro`; if unset, redirects to `/intro`. "Get Started" sets it and goes to `/(tabs)`

### Tabs (`app/(tabs)/_layout.tsx`)
Custom tab bar (`CustomTabBar`) with three visible tabs:

| Tab | File | Contents |
|-----|------|----------|
| Assets | `index.tsx` | Balances / Gold / Silver holdings |
| Zakah | `overview.tsx` | `SummaryCard` + `ZakahBreakdownCard` |
| Payments | `payments.tsx` | Completed and pending payments |

Hidden route (`href: null`):
- `prices.tsx`: renders `PriceSettings`; reached from the options menu or the `PricesCallout` on the Assets tab

### Header
Custom header on every tab: `HeaderTitle` (app icon + name), `PersonSwitcher`, and a menu (bars) icon that opens `OptionsSheet`.

### Options menu (`components/shared/OptionsSheet.tsx`)
- Language (EN / AR)
- Theme (light / dark)
- Prices & Rates → `/prices`
- Backup & Restore: export JSON (timestamped file; share sheet on native, download on web) and import (replace all data, or only the current person's data)

---

## Features

### Assets Tab
- Segmented switch between **Balances**, **Gold** and **Silver** (`AssetTab`)
- Dismissable app intro card (AsyncStorage `@intro_dismissed`) and a `PricesCallout` linking to Prices
- Per-section **subtotals switch** (full-width switch row) showing group totals and a grand total with zakah amount
- Balances: `GroupByToggle` for grouping by currency or by label (or ungrouped)
- Gold / Silver: grouped by purity, with gradient group headers and `GroupTotalRow` subtotals
- Empty states per section with a gradient "add" button
- Add / edit (tap) / delete (with `ConfirmDeleteSheet`) for all holdings
- Currency selection via searchable `CurrencyPickerSheet` (25 currencies)

### Zakah Tab
- **SummaryCard**: zakah due, total paid, remaining (or "fully paid"), nisab threshold with above/below status
- **Close zakah year** button + hint below the SummaryCard (see Zakah Years)
- **ZakahBreakdownCard**: cash & accounts by currency, gold, silver → total wealth and zakah amount
- **Past years** list (once a year is closed); tap a year to open `ClosedYearSheet`

### Zakah Years
Each person has one **open** zakah year; every logged payment belongs to it (`PersonalData.payments`). Agreed rules:
- The year can be closed only when nothing is pending and paid ≥ due (`closeBlocker` in `utils/zakahCalculations.ts`, tolerance 0.005). Below nisab (due 0) can close straight away.
- `CloseYearModal` asks for a name, prefilled with the current Hijri year via `Intl` Umm al-Qura (`defaultZakahYearName`, falls back to the Gregorian year if the device can't convert; confirmed working on Android in the EAS preview build, 2026-12-05), and warns that closing can't be undone. No reopening.
- Closing freezes a `ClosedZakahYear` snapshot (wealth, breakdown, nisab, prices, due, paid, overpaid, close date) and moves the open payments into it; the new open year starts empty.
- Overpayment isn't carried forward; it's recorded as `overpaid` and shown on the closed year.
- Closed years are read-only, stored per person in `PersonalData.closedYears` (optional, so v2 data and old backups stay valid), and included in backup export/import.
- No due date or reminder yet.

### Prices Screen (`PriceSettings`)
- **Base Currency** selector
- **Metal Prices**: gold per gram (24k) + optional per-karat overrides, silver per gram
- **Exchange Rates**: from-currency → base rate table; add / edit / delete

### Payments Tab
- Log payments with amount, currency, optional note, date (native date picker / web `<input type="date">`), and **status** (completed / pending)
- Shows the open zakah year's payments only (description changes once a year has been closed)
- Listed in two groups: **Pending Payments** (with pending total) and **Completed Payments** (with total paid)
- Tap to edit; delete with confirmation; haptic feedback on save
- Scrollbar hidden on web

### Multi-Person Support
- `PersonSwitcher` in the header: add, rename, delete people; active person shown with a checkmark
- Each person has their own holdings and payments; prices and exchange rates are shared
- Active person cannot be deleted while others exist; active person persists across restarts

---

## Internationalisation (EN + AR)
- **`constants/translations.ts`**: typed `en` and `ar` objects (~185 keys each); `ar: typeof en` enforces full coverage
- **`context/LanguageContext.tsx`**: `LanguageProvider`, `useLanguage()`, `t(key, params?)` with `{{param}}` interpolation, `isRTL`
- Persistence: AsyncStorage `@zakah_language`; default English
- **RTL on web**: root `direction: 'rtl'` applied immediately
- **RTL on native**: `I18nManager.forceRTL()`; Alert asks the user to restart
- Many RTL alignment fixes across list items, group totals and toggles
- Covers tabs, headings, empty states, modals, options menu, backup messages, currency names, intro screen

---

## UI & Theming

### Look
- **Fonts**: Inter (400–800) via `@expo-google-fonts/inter`, loaded in `app/_layout.tsx` and referenced by name (e.g. `Inter_600SemiBold`)
- **Colors** (`constants/Colors.ts`): Tailwind-like grays/slates with teal tint
  - Light: background `#F9FAFB`, card `#FFFFFF`, text `#111827`, tint `#2DAEBF`
  - Dark: background `#0F172A`, card `#1E293B`, text `#F1F5F9`, tint `#3EC6D8`
  - Also `success`, `danger`, `warning`, `muted`, `border`, `chrome`, `chromeText`
- **Gradients** (`constants/Gradients.ts`): central `G` map (teal, subtotal, gold/goldDark, silver/silverDark, etc.) plus `CURRENCY_GRADIENTS`; used via `expo-linear-gradient` for icons, cards, buttons and totals. Gold and silver have dark-mode variants
- Animated cards; modals have a max width and handle keyboard clipping on Android and mobile web

### Dark / Light Mode
- Toggle in the options menu; persisted in AsyncStorage `@zakah_theme`; overrides system setting (custom `useColorScheme`)

### Narrow screens
- `ListItem` and `GroupTotalRow` switch to a vertical layout on narrow screens so large numbers don't overflow

---

## Data Model (`types/index.ts`)

```
CurrencyHolding    id, label, currency (ISO), amount
MetalHolding       id, label, type (gold|silver), weightGrams, purity, purityUnit (karats|percentage)
PriceSettings      goldPricePerGram, silverPricePerGram, baseCurrency, goldPurityPrices (Record<karat, price>)
ExchangeRate       id, fromCurrency, rate (1 from = rate base)
ZakahPayment       id, amountBaseCurrency, currency, amountDisplayCurrency, note, paidAt, status? (pending|completed)
PersonalData       currencyHoldings, metalHoldings, payments (open year), closedYears?
ClosedZakahYear    id, name, closedAt, baseCurrency, totalWealth, nisabValue, isAboveNisab, zakahDue, totalPaid, overpaid, gold/silverPricePerGram, breakdown, payments
Person             id, name, data (PersonalData)
StoredAppData      version: 2, activePerson, people[], shared { priceSettings, exchangeRates }
```

A payment with no `status` is treated as completed.

---

## Technical Architecture

| Layer | Implementation |
|-------|---------------|
| State | `ZakahContext`: single context, action functions, `useMemo` for calculations |
| Theme | `ThemeContext`: in-app dark/light toggle, persisted |
| Language | `LanguageContext`: EN/AR, `t()`, RTL helpers, persisted |
| Persistence | `utils/storage.ts`: full JSON blob in `@zakah_calculator_v2`; migrates the old `@zakah_calculator_v1` single-person format on load. `loadAppData` returns ok / empty / unreadable: unreadable data is copied to `@zakah_calculator_unreadable_<timestamp>` before the app starts fresh, and if storage can't be read at all the app doesn't save that session |
| Calculations | Pure functions in `utils/zakahCalculations.ts` |
| Formatting | `utils/formatting.ts`: currency, weight, date, purity |
| Navigation | Expo Router; `/intro` + tabs |
| UI | React Native + themed components (`useThemeColor`, `cardShadow`), `expo-linear-gradient`, Feather / FontAwesome icons |

AsyncStorage keys: `@zakah_calculator_v2`, `@zakah_calculator_v1` (legacy), `@zakah_theme`, `@zakah_language`, `hasSeenIntro`, `@intro_dismissed`, `@zakah_calculator_unreadable_*` (copies of unreadable data).

---

## Components

### Shared (`components/shared/`)
| Component | Purpose |
|-----------|---------|
| `ListItem` | Common row for currency, metal and payment items; vertical layout on narrow screens |
| `GroupTotalRow` | Gradient subtotal / total row; vertical on narrow screens, RTL-aware |
| `GroupByToggle` | Currency / label grouping toggle for balances |
| `GradientButton` | Gradient primary / danger button |
| `OptionsSheet` | Header menu: language, theme, prices link, backup & restore |
| `PersonSwitcher` | Header trigger + sheet to manage people |
| `PricesCallout` | Card on Assets linking to Prices & Rates |
| `CurrencyPickerSheet` | Searchable currency selector (25 currencies, translated names) |
| `ConfirmDeleteSheet` | Bottom sheet delete confirmation |
| `FormInput` | Themed text input with label |
| `PickerRow` | Horizontal pill picker (used for purity in `AddMetalModal`) |
| `SectionHeader` | Section title (used in `PriceSettings`) |
| `EmptyState` | Centred empty message (used in Payments) |

### Feature components
- `components/assets/`: `AddCurrencyModal`, `AddMetalModal`, `CurrencyItem`, `GoldSilverItem`, `PriceSettings`
- `components/payments/`: `AddPaymentModal`, `PaymentItem`
- `components/summary/`: `SummaryCard`, `ZakahBreakdownCard`, `CloseYearModal`, `ClosedYearSheet`

---

## Release Prep
- App name **Zakkit**; Arabic phones show **زكّيت** under the icon (`locales` in `app.json` → `languages/ar.json`)
- Version `1.1.0`; Android package `com.aosmn.zakkit` (new Play Console entry; the old `com.zakalculator.app` entry is being retired)
- Version codes are managed by EAS (`cli.appVersionSource: "remote"`); `versionCode` in `app.json` is ignored
- EAS slug stays `zakalculator` so the EAS project link keeps working
- `eas.json`: development / preview / production build profiles; first upload to the new Play Console app must be manual
- Web: every push to `main` builds the web app and publishes it with GitHub Pages (`.github/workflows/deploy.yml`) at **https://zakkit.aosmn.com** (CNAME `zakkit` → `aosmn.github.io` in GoDaddy DNS)
- Privacy policy: `public/privacy-policy.html`, served at https://zakkit.aosmn.com/privacy-policy
- Play Store listing text, titles and release notes (EN + AR): `docs/Zakkit.md`
- Logo: original artwork `assets/images/logo-full.png` (symbol + "zakkit" wordmark, transparent). Generated from it:
  - `icon.png` and `assets/store/play-icon-512.png`: symbol only on white (also used in the header and intro screen)
  - `adaptive-icon.png`: symbol only, sized to fit Android's safe circle; adaptive and splash backgrounds are `#FFFFFF`
  - `favicon.png`: symbol only, transparent
  - `splash-icon.png`: full logo with wordmark

---

## Commit History (highlights)

| Hash | Description |
|------|-------------|
| `e91eb17` | Initial Expo scaffold |
| `b1dd1d3` | Implement full Zakah Calculator app |
| `8dc7eb3` | Restyle UI with brand palette and dark/light mode toggle |
| `0d98a22` | Prepare for release |
| `9892e8d` | Add export/import, fix price fields, rename tabs |
| `bb65437` | Add multi-person support with per-person holdings and payment history |
| `eda0a9a` | i18n first iteration: EN/AR with RTL layout |
| `328cbd3` | Options menu, delete buttons, UI polish, assets intro |
| `b675bcc` | Modernise UI: Inter fonts, teal palette, gradient icons, redesigned components |
| `8e5ff99` | Animated cards, centralised gradients, SummaryCard redesign |
| `716ee6a` | Assets tab overhaul: per-section subtotal toggles, grand totals |
| `11ffcd8` | Privacy policy page for Play Store (moved to `public/` in `cd685fb`) |
| `6abc608` | Pending payment status with grouped sections |
| `9c44b1e` | `GroupByToggle` component, CurrencyItem RTL fix |
| `2879b7c` | Dark mode gradient variants for gold and silver |
| `1311413` | Extract shared `ListItem` component |
| `9d77e9b` / `8db7fad` | Vertical layout for `ListItem` / `GroupTotalRow` on narrow screens |
| `177288d` | First-launch intro/onboarding screen |

Full history: `git log --oneline`.

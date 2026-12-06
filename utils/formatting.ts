export function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatNumber(value: number, decimals = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatWeight(grams: number, lang?: string): string {
  const unit = lang === "ar" ? "جرام" : "g";
  return `${formatNumber(grams, 2)}${unit}`;
}

export function formatDate(isoString: string, lang: 'en' | 'ar' = 'en'): string {
  const date = new Date(isoString);
  // Arabic: Gregorian calendar and Western digits, matching how amounts are shown
  const locale = lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-US';
  return date.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatPurity(purity: number, unit: 'karats' | 'percentage'): string {
  if (unit === 'karats') return `${purity}k`;
  return `${purity}%`;
}

// Current Hijri year (Umm al-Qura), or null if this device's Intl can't
// convert to the Islamic calendar (some Android JS engines can't).
export function currentHijriYear(date: Date = new Date()): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric',
    }).formatToParts(date);
    const year = parseInt(parts.find((p) => p.type === 'year')?.value ?? '', 10);
    // Without Islamic calendar support Intl falls back to the Gregorian year
    return year >= 1400 && year < 1600 ? year : null;
  } catch {
    return null;
  }
}

// Suggested name for a zakah year being closed: the Hijri year when the
// device supports it (e.g. "1447 AH"), otherwise the Gregorian year.
export function defaultZakahYearName(hijriSuffix: string, date: Date = new Date()): string {
  const hijri = currentHijriYear(date);
  return hijri ? `${hijri} ${hijriSuffix}` : String(date.getFullYear());
}

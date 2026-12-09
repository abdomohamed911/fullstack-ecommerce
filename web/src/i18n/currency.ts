/**
 * Currency and locale plumbing for the storefront.
 *
 * The rates are fixed sample rates, not live ones. They are here so the
 * switcher converts something real instead of relabelling a number.
 */

export type CurrencyCode = "USD" | "EGP" | "EUR" | "GBP" | "AED";
export type LocaleCode = "en" | "ar";

export interface CurrencyOption {
  code: CurrencyCode;
  /** Name shown in the switcher, in the current language. */
  label: Record<LocaleCode, string>;
  /** How many of this currency one US dollar buys. */
  perUsd: number;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: "USD", label: { en: "USD $", ar: "USD $" }, perUsd: 1 },
  { code: "EGP", label: { en: "EGP £E", ar: "EGP £E" }, perUsd: 48.6 },
  { code: "EUR", label: { en: "EUR €", ar: "EUR €" }, perUsd: 0.92 },
  { code: "GBP", label: { en: "GBP £", ar: "GBP £" }, perUsd: 0.79 },
  { code: "AED", label: { en: "AED د.إ", ar: "AED د.إ" }, perUsd: 3.67 },
];

export const LOCALES: Array<{ code: LocaleCode; label: Record<LocaleCode, string> }> = [
  { code: "en", label: { en: "English", ar: "الإنجليزية" } },
  { code: "ar", label: { en: "Arabic", ar: "العربية" } },
];

const INTL_LOCALE: Record<LocaleCode, string> = {
  // Western digits for both, as Egyptian shops show prices.
  en: "en-US",
  ar: "ar-EG-u-nu-latn",
};

export function currencyOf(code: CurrencyCode): CurrencyOption {
  return CURRENCIES.find((entry) => entry.code === code) ?? CURRENCIES[0];
}

/** Convert a USD amount into the chosen currency. */
export function convert(amountUsd: number, code: CurrencyCode): number {
  return amountUsd * currencyOf(code).perUsd;
}

/** Format a USD amount in the chosen currency and language. */
export function formatPrice(amountUsd: number, code: CurrencyCode, locale: LocaleCode): string {
  const value = convert(amountUsd, code);
  try {
    const formatted = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    // Isolate the number and its symbol so right-to-left text does not reorder them.
    return locale === "ar" ? `\u2066${formatted}\u2069` : formatted;
  } catch {
    return `${currencyOf(code).label[locale]} ${value.toFixed(2)}`;
  }
}

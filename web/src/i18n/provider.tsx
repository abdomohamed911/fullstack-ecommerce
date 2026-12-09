import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CURRENCIES, LOCALES, formatPrice, type CurrencyCode, type LocaleCode } from "./currency";
import { AR } from "./dict";

const LOCALE_KEY = "ironmonger.locale";
const CURRENCY_KEY = "ironmonger.currency";

interface I18nValue {
  locale: LocaleCode;
  currency: CurrencyCode;
  dir: "ltr" | "rtl";
  setLocale: (next: LocaleCode) => void;
  setCurrency: (next: CurrencyCode) => void;
  t: (source: string, vars?: Record<string, string | number>) => string;
  money: (amountUsd: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function readLocale(): LocaleCode {
  try {
    const saved = localStorage.getItem(LOCALE_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    /* storage can be blocked; the default is fine */
  }
  return "en";
}

function readCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (saved && CURRENCIES.some((entry) => entry.code === saved)) return saved as CurrencyCode;
  } catch {
    /* storage can be blocked; the default is fine */
  }
  return "USD";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(readLocale);
  const [currency, setCurrencyState] = useState<CurrencyCode>(readCurrency);

  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      /* ignore */
    }
  }, [locale, dir]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      /* ignore */
    }
  }, [currency]);

  const value = useMemo<I18nValue>(() => {
    const table: Record<string, string> | null = locale === "ar" ? AR : null;
    const t = (source: string, vars?: Record<string, string | number>) => {
      let text = (table && table[source]) || source;
      if (vars) {
        for (const [key, replacement] of Object.entries(vars)) {
          text = text.split(`{${key}}`).join(String(replacement));
        }
      }
      return text;
    };
    return {
      locale,
      currency,
      dir,
      setLocale: setLocaleState,
      setCurrency: setCurrencyState,
      t,
      money: (amountUsd: number) => formatPrice(amountUsd, currency, locale),
    };
  }, [locale, currency, dir]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}

export function useDocTitle(title: string | null | undefined) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = title ? `${t(title)} · Ironmonger` : "Ironmonger";
  }, [title, t]);
}

export { LOCALES, CURRENCIES };
export type { LocaleCode, CurrencyCode };

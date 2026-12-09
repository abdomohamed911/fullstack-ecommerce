import { AR_CATEGORIES, AR_COLOURS, AR_PRODUCTS, AR_SIZES } from "./catalogue.ar";
import type { LocaleCode } from "./currency";

export { useI18n, useDocTitle, I18nProvider, LOCALES, CURRENCIES } from "./provider";
export type { LocaleCode, CurrencyCode } from "./currency";
export { formatPrice } from "./currency";

export function categoryName(name: string, locale: LocaleCode): string {
  return locale === "ar" ? AR_CATEGORIES[name] ?? name : name;
}

export function colourName(name: string, locale: LocaleCode): string {
  return locale === "ar" ? AR_COLOURS[name] ?? name : name;
}

export function sizeName(name: string, locale: LocaleCode): string {
  return locale === "ar" ? AR_SIZES[name] ?? name : name;
}

export interface ItemText {
  name: string;
  description: string;
  material: string;
  reviews: Array<{ author: string; title: string; body: string }>;
}

/** Product copy in the current language, falling back to the English catalogue. */
export function itemText(
  slug: string,
  locale: LocaleCode,
  fallback: { name: string; description: string; material?: string; reviews?: Array<{ author: string; title: string; body: string }> },
): ItemText {
  if (locale !== "ar") {
    return {
      name: fallback.name,
      description: fallback.description,
      material: fallback.material ?? "",
      reviews: fallback.reviews ?? [],
    };
  }
  const arabic = AR_PRODUCTS[slug];
  if (!arabic) {
    return {
      name: fallback.name,
      description: fallback.description,
      material: fallback.material ?? "",
      reviews: fallback.reviews ?? [],
    };
  }
  return {
    name: arabic.name,
    description: arabic.description,
    material: arabic.material || (fallback.material ?? ""),
    reviews: arabic.reviews.length
      ? arabic.reviews
      : fallback.reviews ?? [],
  };
}

/** Just the name, for cart lines and order rows that only store a slug. */
export function itemName(slug: string, locale: LocaleCode, fallback: string): string {
  if (locale !== "ar") return fallback;
  return AR_PRODUCTS[slug]?.name ?? fallback;
}

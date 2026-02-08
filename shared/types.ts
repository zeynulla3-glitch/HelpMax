/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

export const CATEGORIES = [
  { value: "medical", labelKey: "category_medical" },
  { value: "disability", labelKey: "category_disability" },
  { value: "children", labelKey: "category_children" },
  { value: "financial_crisis", labelKey: "category_financial" },
  { value: "war_disaster", labelKey: "category_war" },
  { value: "elderly", labelKey: "category_elderly" },
  { value: "education", labelKey: "category_education" },
  { value: "housing", labelKey: "category_housing" },
  { value: "other", labelKey: "category_other" },
] as const;

export const URGENCY_LEVELS = [
  { value: "normal", labelKey: "urgency_normal", color: "bg-green-100 text-green-800" },
  { value: "urgent", labelKey: "urgency_urgent", color: "bg-amber-100 text-amber-800" },
  { value: "critical", labelKey: "urgency_critical", color: "bg-red-100 text-red-800" },
] as const;

export const VERIFICATION_LEVELS = [
  { value: "unverified", labelKey: "verification_unverified" },
  { value: "id_verified", labelKey: "verification_id" },
  { value: "ngo_verified", labelKey: "verification_ngo" },
  { value: "platform_verified", labelKey: "verification_platform" },
] as const;

export const CURRENCIES = [
  { value: "USD", symbol: "$", name: "US Dollar" },
  { value: "EUR", symbol: "€", name: "Euro" },
  { value: "GBP", symbol: "£", name: "British Pound" },
  { value: "TRY", symbol: "₺", name: "Turkish Lira" },
  { value: "AZN", symbol: "₼", name: "Azerbaijani Manat" },
  { value: "RUB", symbol: "₽", name: "Russian Ruble" },
] as const;

export const FUNDING_PURPOSES = [
  { value: "surgery", labelKey: "purpose_surgery" },
  { value: "medication", labelKey: "purpose_medication" },
  { value: "hospital_stay", labelKey: "purpose_hospital" },
  { value: "rehabilitation", labelKey: "purpose_rehab" },
  { value: "living_expenses", labelKey: "purpose_living" },
  { value: "education", labelKey: "purpose_education" },
  { value: "other", labelKey: "purpose_other" },
] as const;

export type CategoryType = typeof CATEGORIES[number]["value"];
export type UrgencyType = typeof URGENCY_LEVELS[number]["value"];
export type CurrencyType = typeof CURRENCIES[number]["value"];

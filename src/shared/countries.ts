export interface CountryOption {
  code: string;
  name: string;
  dial?: string;
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  { code: "TR", name: "Türkiye", dial: "+90" },
  { code: "DE", name: "Almanya", dial: "+49" },
  { code: "GB", name: "Birleşik Krallık", dial: "+44" },
  { code: "NL", name: "Hollanda", dial: "+31" },
  { code: "FR", name: "Fransa", dial: "+33" },
  { code: "BE", name: "Belçika", dial: "+32" },
  { code: "CH", name: "İsviçre", dial: "+41" },
  { code: "AT", name: "Avusturya", dial: "+43" },
  { code: "US", name: "ABD", dial: "+1" },
  { code: "CA", name: "Kanada", dial: "+1" },
  { code: "AE", name: "Birleşik Arap Emirlikleri", dial: "+971" },
  { code: "SA", name: "Suudi Arabistan", dial: "+966" },
  { code: "QA", name: "Katar", dial: "+974" },
  { code: "KW", name: "Kuveyt", dial: "+965" },
  { code: "RU", name: "Rusya", dial: "+7" },
  { code: "AZ", name: "Azerbaycan", dial: "+994" },
  { code: "IT", name: "İtalya", dial: "+39" },
  { code: "ES", name: "İspanya", dial: "+34" },
  { code: "SE", name: "İsveç", dial: "+46" },
  { code: "NO", name: "Norveç", dial: "+47" },
  { code: "DK", name: "Danimarka", dial: "+45" },
  { code: "IE", name: "İrlanda", dial: "+353" },
  { code: "AU", name: "Avustralya", dial: "+61" },
  { code: "PL", name: "Polonya", dial: "+48" },
  { code: "RO", name: "Romanya", dial: "+40" },
  { code: "BG", name: "Bulgaristan", dial: "+359" },
  { code: "GR", name: "Yunanistan", dial: "+30" },
  { code: "OTHER", name: "Diğer" },
] as const;

export const POPULAR_COUNTRY_CODES = ["TR", "DE", "GB", "NL", "AE", "US"] as const;

export const PATIENT_COUNTRIES: readonly string[] = COUNTRY_OPTIONS.map((c) => c.name);

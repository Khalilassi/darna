/**
 * Darna design tokens. Brand values are centralized here so the product name and palette can be
 * changed without touching components. Arabic-first "emerald & brass on ivory" system: deep emerald
 * for trust, brass for premium accents, warm ivory neutrals. Every text/background pair used by the
 * apps meets WCAG AA (4.5:1) in both schemes. No imitation of any developer's branding.
 */
export const brand = {
  name: "Darna",
  nameAr: "دارنا",
  tagline: "Homes, direct from verified owners",
  taglineAr: "بيوت مباشرة من ملاك موثقين",
} as const;

export const palette = {
  emerald950: "#04110D",
  emerald900: "#073B31",
  emerald800: "#09473B",
  emerald700: "#0B5345",
  emerald500: "#1F7A66",
  emerald300: "#5BC3A7",
  emerald100: "#E0EFEA",
  emerald50: "#F0F7F4",
  brass700: "#8C5E14",
  brass500: "#B98A3E",
  brass300: "#E2B366",
  brass100: "#F5EBD8",
  ink950: "#0C1311",
  ink900: "#131C19",
  ink800: "#1B2622",
  ink700: "#2A3631",
  ink600: "#5A6460",
  ink400: "#A1ADA8",
  ink300: "#C9CCC6",
  ivory200: "#E2DED5",
  ivory100: "#EFECE5",
  ivory50: "#F7F5F0",
  white: "#FFFFFF",
  red600: "#B42318",
  red100: "#FCE9E7",
  amber600: "#8F5300",
  amber100: "#FBEFD9",
  blue600: "#1D5A96",
  blue100: "#E3ECF7",
  green600: "#17734A",
  green100: "#E0F2E8",
} as const;

export interface ColorScheme {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  onPrimary: string;
  accent: string;
  accentMuted: string;
  danger: string;
  dangerMuted: string;
  warning: string;
  warningMuted: string;
  info: string;
  infoMuted: string;
  success: string;
  successMuted: string;
  verified: string;
}

export const light: ColorScheme = {
  background: palette.ivory50,
  surface: palette.white,
  surfaceMuted: palette.ivory100,
  border: palette.ivory200,
  text: "#13201C",
  textMuted: palette.ink600,
  textInverse: palette.white,
  primary: palette.emerald700,
  primaryPressed: palette.emerald900,
  primaryMuted: palette.emerald100,
  onPrimary: palette.white,
  accent: palette.brass700,
  accentMuted: palette.brass100,
  danger: palette.red600,
  dangerMuted: palette.red100,
  warning: palette.amber600,
  warningMuted: palette.amber100,
  info: palette.blue600,
  infoMuted: palette.blue100,
  success: palette.green600,
  successMuted: palette.green100,
  verified: palette.emerald700,
};

export const dark: ColorScheme = {
  background: palette.ink950,
  surface: palette.ink900,
  surfaceMuted: palette.ink800,
  border: palette.ink700,
  text: "#ECF1EE",
  textMuted: palette.ink400,
  textInverse: palette.ink900,
  primary: palette.emerald300,
  primaryPressed: "#4AAE93",
  primaryMuted: "#123129",
  onPrimary: palette.emerald950,
  accent: palette.brass300,
  accentMuted: "#33280F",
  danger: "#F0877A",
  dangerMuted: "#3A1D19",
  warning: "#E8AC52",
  warningMuted: "#36280F",
  info: "#86B6E8",
  infoMuted: "#17283A",
  success: "#6FCF9C",
  successMuted: "#14301F",
  verified: palette.emerald300,
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radii = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/**
 * IBM Plex Sans Arabic: one professional family covering Arabic and Latin. Native apps select weights
 * by family name (fontWeight alone does not pick a custom face on Android); the web uses `family`.
 */
export const fonts = {
  family: "IBM Plex Sans Arabic",
  regular: "IBMPlexSansArabic_400Regular",
  medium: "IBMPlexSansArabic_500Medium",
  semibold: "IBMPlexSansArabic_600SemiBold",
  bold: "IBMPlexSansArabic_700Bold",
} as const;

export type FontWeight = "400" | "500" | "600" | "700";
export const fontByWeight: Record<FontWeight, string> = {
  "400": fonts.regular,
  "500": fonts.medium,
  "600": fonts.semibold,
  "700": fonts.bold,
};

/** Arabic-first type scale: generous line heights for Arabic ascenders/dots, and no letter spacing (it breaks joining). */
export const typography = {
  display: { fontSize: 32, lineHeight: 44, fontWeight: "700" },
  title: { fontSize: 24, lineHeight: 34, fontWeight: "700" },
  heading: { fontSize: 18, lineHeight: 28, fontWeight: "600" },
  body: { fontSize: 16, lineHeight: 26, fontWeight: "400" },
  bodyStrong: { fontSize: 16, lineHeight: 26, fontWeight: "600" },
  caption: { fontSize: 13, lineHeight: 20, fontWeight: "400" },
  label: { fontSize: 12, lineHeight: 18, fontWeight: "600" },
  price: { fontSize: 22, lineHeight: 30, fontWeight: "700" },
} as const;

export const shadow = {
  card: { shadowColor: "#0C1311", shadowOpacity: 0.07, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
} as const;

/** Egyptian pound formatting. Uses Arabic-Indic digits for 'ar'. */
export function formatEGP(value: string | number | null | undefined, locale: "en" | "ar" = "en", opts: { compact?: boolean } = {}): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "—";
  const tag = locale === "ar" ? "ar-EG" : "en-EG";
  try {
    return new Intl.NumberFormat(tag, {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: opts.compact ? 1 : 0,
      notation: opts.compact ? "compact" : "standard",
    }).format(n);
  } catch {
    // Some JS engines (older Hermes builds) reject `notation`; fall back to a plain full amount.
    return new Intl.NumberFormat(tag, { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(n);
  }
}

/**
 * Darna by Evo Space: design tokens (single source of truth for mobile, web and admin).
 *
 * Palette: Deep Teal (trust), Champagne (restrained premium accent), Ivory (warm paper), Charcoal
 * (text). Every text/background pair used by the apps meets WCAG AA (4.5:1) in both schemes; see
 * docs/design/design-system.md. Champagne is never used as text on light backgrounds (1.65:1 on
 * ivory): use `accent` for text and `champagne` only for fills, rules and marks on teal/dark.
 * Darna is an independent Evo Space product: no developer (TMG) branding is imitated.
 */
export const brand = {
  name: "Darna",
  nameAr: "دارنا",
  endorsement: "by Evo Space",
  endorsementAr: "من Evo Space",
  company: "Evo Space",
  tagline: "Your home. Direct from the owner.",
  taglineAr: "من المالك مباشرة.",
} as const;

export const palette = {
  teal950: "#031E21",
  teal900: "#052D31",
  teal800: "#073D43",
  teal700: "#0D4E55",
  teal500: "#2F7E80",
  teal300: "#7FCBC4",
  teal100: "#E2EDEC",
  teal50: "#F0F6F5",
  champagne700: "#7A5718",
  champagne500: "#B8924F",
  champagne300: "#DDBD85",
  champagne100: "#F5EBD7",
  charcoal950: "#0A1315",
  charcoal900: "#111E21",
  charcoal800: "#172A2E",
  charcoal700: "#22383D",
  charcoal600: "#18272D",
  slate600: "#55636A",
  slate400: "#9EB0B2",
  ivory200: "#E2DCCF",
  ivory100: "#EEEAE0",
  ivory50: "#F7F5EF",
  white: "#FFFFFF",
  red600: "#B42318",
  red100: "#FCE9E7",
  amber600: "#8A4F00",
  amber100: "#FBEFD9",
  blue600: "#1D5A96",
  blue100: "#E3ECF7",
  green600: "#17734A",
  green100: "#E0F2E8",
  // Legacy aliases kept so existing imports keep compiling.
  emerald700: "#073D43",
  brass700: "#7A5718",
} as const;

export interface ColorScheme {
  background: string;
  surface: string;
  surfaceMuted: string;
  /** Raised surface for sheets/popovers (slightly lighter than surface in dark mode). */
  surfaceRaised: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  onPrimary: string;
  /** Deep brand surface for hero bands (teal in both schemes). */
  brandSurface: string;
  onBrandSurface: string;
  /** Decorative champagne: fills, rules, the logo threshold. Never body text on light. */
  champagne: string;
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
  /** Dark translucent chip over photography. */
  scrim: string;
  /** Round controls floating on photography (back, share, favourite). Same in both schemes. */
  photoControlBg: string;
  photoControlFg: string;
  focus: string;
}

export const light: ColorScheme = {
  background: palette.ivory50,
  surface: palette.white,
  surfaceMuted: palette.ivory100,
  surfaceRaised: palette.white,
  border: palette.ivory200,
  borderStrong: "#CFC7B6",
  text: palette.charcoal600,
  textMuted: palette.slate600,
  textInverse: palette.white,
  primary: palette.teal800,
  primaryPressed: palette.teal900,
  primaryMuted: palette.teal100,
  onPrimary: palette.white,
  brandSurface: palette.teal800,
  onBrandSurface: palette.ivory50,
  champagne: palette.champagne300,
  accent: palette.champagne700,
  accentMuted: palette.champagne100,
  danger: palette.red600,
  dangerMuted: palette.red100,
  warning: palette.amber600,
  warningMuted: palette.amber100,
  info: palette.blue600,
  infoMuted: palette.blue100,
  success: palette.green600,
  successMuted: palette.green100,
  verified: palette.teal800,
  scrim: "rgba(10,19,21,0.72)",
  photoControlBg: "rgba(255,255,255,0.94)",
  photoControlFg: palette.charcoal600,
  focus: palette.teal500,
};

export const dark: ColorScheme = {
  background: palette.charcoal950,
  surface: palette.charcoal900,
  surfaceMuted: palette.charcoal800,
  surfaceRaised: "#1A2D31",
  border: palette.charcoal700,
  borderStrong: "#334C52",
  text: "#EEF1EE",
  textMuted: palette.slate400,
  textInverse: palette.charcoal900,
  primary: palette.teal300,
  primaryPressed: "#6AB8B1",
  primaryMuted: "#123236",
  onPrimary: "#04282C",
  brandSurface: "#0B3337",
  onBrandSurface: palette.ivory50,
  champagne: palette.champagne300,
  accent: palette.champagne300,
  accentMuted: "#33290F",
  danger: "#F0877A",
  dangerMuted: "#3A1D19",
  warning: "#E8AC52",
  warningMuted: "#36280F",
  info: "#86B6E8",
  infoMuted: "#17283A",
  success: "#6FCF9C",
  successMuted: "#14301F",
  verified: palette.teal300,
  scrim: "rgba(5,12,13,0.74)",
  photoControlBg: "rgba(255,255,255,0.94)",
  photoControlFg: palette.charcoal600,
  focus: palette.teal300,
};

/** 4-pt spacing scale. */
export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
/** Radii: soft, architectural (cards 20, photos 16, controls pill). */
export const radii = { xs: 6, sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;

/**
 * IBM Plex Sans Arabic: one professional family covering Arabic and Latin (no second family to load).
 * Native apps select weights by family name (fontWeight alone does not pick a custom face on Android).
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

/** Arabic-first type scale: generous line heights for Arabic marks, and no letter spacing (it breaks joining). */
export const typography = {
  hero: { fontSize: 38, lineHeight: 54, fontWeight: "700" },
  display: { fontSize: 30, lineHeight: 44, fontWeight: "700" },
  title: { fontSize: 22, lineHeight: 34, fontWeight: "700" },
  heading: { fontSize: 18, lineHeight: 28, fontWeight: "600" },
  body: { fontSize: 16, lineHeight: 26, fontWeight: "400" },
  bodyStrong: { fontSize: 16, lineHeight: 26, fontWeight: "600" },
  caption: { fontSize: 13, lineHeight: 20, fontWeight: "400" },
  label: { fontSize: 12, lineHeight: 18, fontWeight: "600" },
  overline: { fontSize: 12, lineHeight: 18, fontWeight: "500" },
  price: { fontSize: 24, lineHeight: 34, fontWeight: "700" },
  figure: { fontSize: 20, lineHeight: 30, fontWeight: "600" },
} as const;

/** Elevation: restrained. Most surfaces rely on hairline borders; shadows are for floating layers. */
export const elevation = {
  none: { shadowOpacity: 0, elevation: 0 },
  card: { shadowColor: "#0A1315", shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 1 },
  raised: { shadowColor: "#0A1315", shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  floating: { shadowColor: "#0A1315", shadowOpacity: 0.16, shadowRadius: 28, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
} as const;
/** Back-compat alias. */
export const shadow = { card: elevation.card } as const;

/** Motion: short and calm. Respect reduced-motion (skip transforms, keep opacity). */
export const motion = {
  duration: { instant: 90, fast: 160, base: 220, slow: 320 },
  easing: { standard: "cubic-bezier(0.2, 0, 0, 1)", decelerate: "cubic-bezier(0, 0, 0, 1)", accelerate: "cubic-bezier(0.3, 0, 1, 1)" },
  pressScale: 0.98,
} as const;

/** Interactive states expressed as opacity deltas over the base colour. */
export const states = { hover: 0.06, pressed: 0.12, disabledOpacity: 0.45, focusRing: 3 } as const;

/** Minimum touch target (WCAG 2.5.5 / platform guidelines). */
export const a11y = { minTouch: 44 } as const;

/**
 * Logo geometry (viewBox 0 0 64 64), shared by every platform so the mark renders identically.
 * An arched doorway, slightly open: champagne light between the two leaves falls onto the threshold.
 */
export const logo = {
  viewBox: 64,
  tile: { radius: 16, color: palette.teal800 },
  arch: { x: 21, y: 15, width: 22, height: 33, color: palette.champagne300 },
  leaves: { left: { x: 21, width: 10 }, right: { x: 33.5, width: 9.5 }, color: palette.ivory50 },
  threshold: { x: 14, y: 50, width: 36, height: 4, radius: 2, color: palette.champagne300 },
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

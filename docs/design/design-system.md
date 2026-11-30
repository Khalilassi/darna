# Design system

Source of truth: `packages/design-tokens/src/index.ts`. Mobile reads tokens through `useTheme()`
(`apps/mobile/src/theme`); web and admin emit them as CSS custom properties (`--c-*`, `--space-*`,
`--radius-*`) from `lib/theme.ts`. No component hardcodes colours outside the tokens; the only literal
colours left are the champagne-on-teal button pressed state and documented brand assets.

## Colour

| Role | Light | Dark |
|---|---|---|
| Brand: Deep Teal | `#073D43` (primary, brand surface) | `#7FCBC4` primary · `#0B3337` brand surface |
| Brand: Champagne | `#DDBD85` (fills, rules, marks only) | `#DDBD85` (also text) |
| Ivory (background) | `#F7F5EF` | — |
| Charcoal (text) | `#18272D` | background `#0A1315`, text `#EEF1EE` |
| Accent text (champagne family) | `#7A5718` | `#DDBD85` |

Semantic tokens: `background, surface, surfaceMuted, surfaceRaised, border, borderStrong, text, textMuted,
textInverse, primary, primaryPressed, primaryMuted, onPrimary, brandSurface, onBrandSurface, champagne,
accent, accentMuted, danger(+Muted), warning(+Muted), info(+Muted), success(+Muted), verified, scrim,
photoControlBg, photoControlFg, focus`.

### Contrast (WCAG 2.2 AA, 4.5:1 for normal text)

Every pair below is used for text in the apps; all pass in both schemes.

| Text | On | Light | Dark |
|---|---|---|---|
| `text` | `background` | 14.09:1 | 16.52:1 |
| `text` | `surface` | 15.36:1 | 14.98:1 |
| `textMuted` | `background` | 5.70:1 | 8.33:1 |
| `textMuted` | `surface` | 6.21:1 | 7.56:1 |
| `textMuted` | `surfaceMuted` | 5.17:1 | 6.61:1 |
| `onPrimary` | `primary` | 11.95:1 | 8.36:1 |
| `primary` | `background` | 10.96:1 | 10.07:1 |
| `primary` | `primaryMuted` | 9.99:1 | 7.32:1 |
| `accent` | `background` | 6.01:1 | 10.47:1 |
| `accent` | `accentMuted` | 5.54:1 | 7.98:1 |
| `onBrandSurface` | `brandSurface` | 10.96:1 | 12.48:1 |
| `champagne` | `brandSurface` | 6.65:1 | 7.58:1 |
| `danger` | `dangerMuted` | 5.62:1 | 6.17:1 |
| `warning` | `warningMuted` | 5.77:1 | 7.12:1 |
| `info` | `infoMuted` | 5.96:1 | 7.04:1 |
| `success` | `successMuted` | 5.03:1 | 7.53:1 |

Champagne on ivory is 1.65:1: decorative only (rules, bar segments, the logo), never text on light.

## Typography

IBM Plex Sans Arabic (400/500/600/700) for Arabic and Latin. Native apps select the face by family name
per weight (`T` folds `fontWeight` into `fontFamily`); web uses `next/font`. Arabic gets taller line
heights and zero letter-spacing.

| Variant | Size / line | Weight | Use |
|---|---|---|---|
| `hero` | 38 / 54 | 700 | Welcome headline |
| `display` | 30 / 44 | 700 | Screen titles, key figures |
| `title` | 22 / 34 | 700 | Section titles, card titles |
| `heading` | 18 / 28 | 600 | Sub-sections |
| `price` | 24 / 34 | 700 | Card prices |
| `figure` | 20 / 30 | 600 | Financial tiles |
| `body` / `bodyStrong` | 16 / 26 | 400 / 600 | Text |
| `caption` | 13 / 20 | 400 | Secondary text |
| `label` / `overline` | 12 / 18 | 600 / 500 | Chips, eyebrows |

Amounts inside RTL text use `writingDirection: "auto"` (mobile) or isolated spans (web) so EGP values keep
their order; Arabic UI uses Arabic-Indic digits via `Intl` (`ar-EG`).

## Spacing, radii, elevation, motion, states

- **Spacing** (4-pt): `xxs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32 · xxxl 48`.
- **Radii**: `xs 6 · sm 10 · md 14 · lg 20 · xl 28 · pill`. Cards and photos 20; controls pill.
- **Elevation**: `none · card · raised · floating`. Most surfaces use a hairline border; shadows are for
  floating layers (action bar). Dark mode drops shadows and separates layers with lighter surfaces.
- **Motion**: durations `90 / 160 / 220 / 320 ms`, standard easing `cubic-bezier(.2,0,0,1)`, press scale
  `0.98`. Skeleton pulse and hover zoom are disabled under reduced motion.
- **States**: hover +6%, pressed +12%, disabled 45% opacity, 3 px focus ring in `focus`.
- **Touch targets**: 44 px minimum (`a11y.minTouch`).

## Components (mobile, `apps/mobile/src/components`)

| Component | Notes |
|---|---|
| `BrandMark`, `Logo` | Mark from the `logo` token; `Logo endorsed` adds "by Evo Space" |
| `T` | Themed text, all typography variants, tones incl. `onBrand`, `champagne` |
| `Button` | `primary, secondary, outline, ghost, danger, champagne, onBrand`; pill; 44+ px |
| `Card` | `default` (hairline + soft shadow), `muted`, `brand` (teal hero) |
| `Badge` | Tones incl. `verified`, `featured` (paid placement, always labelled), `light` (on photos) |
| `ListingCard` | Photo-first; favourite + compare are sibling buttons (no nested buttons); badges only from API flags |
| `Skeleton`, `ListingCardSkeleton`, `ListSkeleton` | Reduced-motion aware; announced as progress |
| `PriceBreakdown` | Cash hero, at-signing vs later bar (only when API parts sum to the API total), financial tiles, installment timeline, provenance legend, line items |
| `Stepper`, `Notice`, `States`, `Layout`, `Choice`… | Restyled through tokens |

Web and admin mirror the same tokens in CSS (`.btn`, `.card`, `.chip`, `.figure-hero`, `.composition`,
`.stat`, `.table`, …).

## Provenance language (never fabricated)

| Label | Meaning |
|---|---|
| Verified | A Darna reviewer matched the figure against the owner's submitted statements |
| Seller provided | Entered by the owner, not yet checked |
| Estimate | Darna's estimate; shown separately from the known total |
| Unknown | Not confirmed; excluded from totals |

"Verified owner" means the owner's identity verification was approved. "Featured" always reads
"Featured · promoted" and is explained as paid placement, not a quality mark.

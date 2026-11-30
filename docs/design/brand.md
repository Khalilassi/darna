# Brand identity

## Names and taglines

| | Arabic | English |
|---|---|---|
| Brand | دارنا | Darna |
| Endorsement | by Evo Space | by Evo Space |
| Tagline | من المالك مباشرة. | Your home. Direct from the owner. |

Darna is always the dominant name. "by Evo Space" appears small, beneath or beside the wordmark, never
larger than ~40% of the wordmark height. The footer also states: "Darna is a product of Evo Space,
independent of any developer." Nothing in the identity imitates TMG or any developer's branding.

## The mark

An arched doorway inside a deep-teal tile, **slightly open**: champagne light shows between the two door
leaves and falls onto a champagne threshold.

- **Doorway / arch**: home, and a familiar architectural form across Egyptian and Arab cities. Deliberately
  not a roof (the generic real-estate cliché).
- **Two leaves meeting**: owner and buyer, with nobody in between.
- **Light through the gap + threshold**: the door opening, transparency, and the moment of handover.

Geometry lives in the `logo` token (64-unit grid), so the app (drawn with views), the web (inline SVG) and
the icon files render the same shape.

## Assets

| Asset | Path |
|---|---|
| Mark (vector, full colour) | `packages/design-tokens/brand/darna-mark.svg` |
| Mark (single colour, `currentColor`) | `packages/design-tokens/brand/darna-mark-mono.svg` |
| Mark (single colour, ivory) | `packages/design-tokens/brand/darna-mark-mono-ivory.svg` |
| Mark 1024 PNG | `packages/design-tokens/brand/darna-mark-1024.png` |
| Lockup light / dark (Arabic + English + endorsement) | `packages/design-tokens/brand/darna-lockup-{light,dark}.png` |
| App icon (iOS / legacy Android) | `apps/mobile/assets/icon.png` |
| Android adaptive foreground (bg `#073D43`) | `apps/mobile/assets/adaptive-icon.png` |
| Splash (bg `#073D43`) | `apps/mobile/assets/splash-icon.png` |
| Favicon (vector) + Apple touch icon | `apps/{web,admin}/src/app/icon.svg`, `apple-icon.png` |
| React marks | `apps/mobile/src/components/Brand.tsx` (`BrandMark`, `Logo`), `apps/{web,admin}/src/components/BrandMark.tsx` |

Regenerate PNGs after editing the SVGs:

```
npx -y -p playwright@1.57.0 node scripts/brand-assets.mjs
```

## Usage rules

- Minimum size: 20 px for the mark; 28 px when shown with the wordmark.
- Clear space: at least the threshold width ÷ 4 on every side.
- On teal or dark backgrounds use the full-colour mark (the tile reads against `#0B3337` and darker); on
  photography place it on a teal scrim.
- Champagne is never body text on light backgrounds (contrast 1.65:1 on ivory).
- Do not recolour the tile, rotate the mark, add a roof, or set the wordmark in another typeface.

## Typography

IBM Plex Sans Arabic for both scripts (one family keeps Arabic and Latin optically matched and loads one
font). No letter-spacing on Arabic (it breaks joining). The English wordmark in the lockup is tracked
uppercase "DARNA"; in UI it is set in title case.

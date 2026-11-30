# Darna by Evo Space — Design

Darna is an owner-direct real-estate marketplace for Madinaty and the other TMG communities, operated by
Evo Space. Darna is the consumer brand; "by Evo Space" is a quiet corporate endorsement. Darna is
independent of Talaat Moustafa Group and every developer.

| Document | What it covers |
|---|---|
| [brand.md](brand.md) | Logo concept, lockups, taglines, usage rules, asset list |
| [design-system.md](design-system.md) | Tokens (colour, type, spacing, radii, elevation, motion, states), contrast table, components |
| [screen-inventory.md](screen-inventory.md) | Every mobile screen, web route and admin page, and how each was treated |
| [implementation-report.md](implementation-report.md) | What changed, before/after, validation and test results, known gaps, recommendations |
| [screenshots/](screenshots) | Real screenshots of the running apps (Arabic/English, light/dark, desktop/mobile web, admin) |

Single source of truth: `packages/design-tokens/src/index.ts` (and vector brand sources in
`packages/design-tokens/brand/`). Regenerate raster brand assets with `scripts/brand-assets.mjs`.

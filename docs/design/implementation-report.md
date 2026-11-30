# UI/UX implementation report: Darna by Evo Space v2

Branch: `design/darna-evo-space-v2` (from `main`). Architecture, API contracts, routes, deep links, auth,
permissions, financial formulas and business rules are unchanged.

## What changed

1. **Brand identity**: open-doorway mark, lockups, app icon, adaptive icon, splash, favicons
   ([brand.md](brand.md)).
2. **Design system**: new palette (Deep Teal, Champagne, Ivory, Charcoal) with every text pair AA in both
   themes; elevation, motion, state, accessibility and logo tokens ([design-system.md](design-system.md)).
3. **Mobile**:
   - **Reworked:** welcome, sign-in/up, Explore, listing card, listing details and its financial dashboard,
     deal workspace header, owner dashboard.
   - **Restyled through the system:** all other screens.
   - See [screen-inventory.md](screen-inventory.md).
4. **Website**:
   - **Reworked:** brand header/footer, photographic hero, financial hero and composition bar.
   - **Tokens:** all hard-coded colours replaced.
5. **Admin**: operations console shell with grouped navigation; refined tiles and tables.
6. **Fixes found during validation**:
   - Invisible language button on welcome.
   - Nested `<button>` in listing cards (invalid HTML on web).
   - Invalid `direction` style (two screens).
   - "Unit" left untranslated in the Arabic installment schedule.
   - Districts sorted as text (B10 before B2).

### Financial presentation rules

The financial dashboard only rearranges figures returned by the API. The two-part "at signing vs later"
bar is drawn only when `initial_cash_required + future_liabilities` equals `known_total_cost`. Otherwise
it is hidden, and no figure is computed client-side.

Provenance (verified / seller provided / estimate / unknown) is shown on every line, with a legend.
Verification copy states exactly what the flags mean:

- **Verified owner:** the owner's identity check was approved.
- **Financials verified:** a reviewer matched the owner's figures against submitted statements.

## Before and after

| Before | After |
|---|---|
| ![before](screenshots/before-mobile.jpg) | ![after](screenshots/after-mobile.jpg) |

## Screenshots

All are real screenshots of the running apps against the UAT API (synthetic seed data).

| Platform | Arabic and English, light and dark | Other views |
|---|---|---|
| Mobile | `mobile-welcome.jpg`, `mobile-login.jpg`, `mobile-register.jpg`, `mobile-explore.jpg`, `mobile-listing.jpg`, `mobile-deal.jpg`, `mobile-inbox.jpg`, `mobile-profile.jpg`, `mobile-owner.jpg` | `mobile-financial-intelligence-ar.jpg`: full scroll of the financial dashboard |
| Web | — | `web-desktop-ar-light.jpg`, `web-desktop-en-dark.jpg`, `web-listings-en-light.jpg`, `web-mobile-ar.jpg` (responsive home and listing detail) |
| Admin | — | `admin-dashboard-light.jpg`, `admin-verifications-light.jpg`, `admin-listings-dark.jpg` |

Mobile screenshots come from the Expo **web** build at 390×844. The native builds were not re-screenshotted
on a device in this pass (see gaps).

## Test execution

| Check | Result |
|---|---|
| `npm run typecheck` (all workspaces) | Pass |
| Mobile unit tests (Jest) | 92 / 92 pass (5 new: brand mark, skeleton a11y, compare is a separate control, composition-bar guard, provenance legend) |
| Web unit tests (Vitest) | 11 / 11 pass |
| Admin unit tests (Vitest) | 42 / 42 pass |
| `next build` web and admin | Pass |
| Contrast audit (token pairs) | All ≥ 5.03:1 |

Test changes, all for intended copy changes, none weakened:

- **Web RTL test:** now expects the new Arabic tagline as the landing `<h1>`.
- **Web smoke test:** now expects "Direct from the owner" in the English hero.

## Not validated (needs follow-up)

- **Browser smoke tests** (`apps/{web,admin}/e2e`): they need the CI Postgres and API stack, so they weren't
  run locally. Selectors were reviewed. The admin nav check still reads link text only, and the web hero
  check was updated.
- **Native builds on device:** the mobile changes were verified on Expo web plus unit tests. Not yet done:
  - Rebuild the APK/IPA.
  - Check the splash plugin, adaptive icon and fonts on device.
  - Run the native RTL pass (Android and iOS).
- **Lint:** the workspaces have no lint scripts (the root `lint` is a no-op), and running `eslint` directly
  fails on a pre-existing config issue.
- **Python API and Playwright e2e in CI:** not run locally. The only API-side change in this branch history
  is seed data and photos (previous commit).
- **Screen-reader passes** (TalkBack/VoiceOver) were not performed. Labels, roles and touch sizes were
  reviewed in code.

## Remaining issues and recommendations

1. **Remaining screens:** the filters, offer, viewing, owner listing creation and edit, and performance
   screens are restyled but not re-laid-out.
   - **Next pass:** a progressive multi-step listing-creation flow (photos → facts → price → review), using
     the existing endpoints.
2. **Gradients:** the welcome scrim is built from stacked bands so no gradient dependency is needed. If
   `expo-linear-gradient` is acceptable later, swap it in.
3. **Shared brand mark:** add a shared `@darna/ui` package for the web BrandMark, which is duplicated in web
   and admin (small and token-driven, but duplicated).
4. **English titles in Arabic UI:** they render correctly but look mixed. Encourage owners to add
   per-language titles (API change, out of scope).
5. **Photos:** listing photos in the demo seed are openly licensed stand-ins (credits page). Production
   listings use owner uploads.

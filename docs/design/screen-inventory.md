# Screen inventory

Treatment key:

- **Reworked**: layout and hierarchy redesigned in this branch.
- **System**: unchanged structure, restyled through the new tokens and shared components (colours, type,
  radii, buttons, cards, badges, headers, tab bar).

Routes, deep links, test IDs and business logic are unchanged everywhere.

## Mobile app (`apps/mobile/app`)

| Route | Screen | Treatment | Notes |
|---|---|---|---|
| `welcome` | Welcome | Reworked | Full-bleed Madinaty photography, endorsed lockup, tagline, guest browsing, language switch (was invisible) |
| `login`, `register` | Sign in / Create account | Reworked | Brand lockup, display headline |
| `verify-phone` | Phone verification | System | |
| `index` | Entry redirect | — | |
| `(tabs)/explore` | Explore | Reworked | Brand mark, project picker, search, buy/rent, district chips in natural order (B1…B15, V1…V4, Privado), quick filters (installments, ready, apartments, villas, market, save search), compare on cards, skeletons |
| `(tabs)/saved` | Favourites | System | New ListingCard |
| `(tabs)/inbox` | Conversations / viewings | System | |
| `(tabs)/deals` | Deals list | System | |
| `(tabs)/profile` | Profile & menu | System | |
| `listing/[id]` | Property details | Reworked | Gallery dots + counter, identity, price card, verification panel (owner identity, financials) with plain-language meaning, key-facts tiles with icons, Darna Financial Intelligence section |
| `compare` | Comparison | System | Cards now expose compare toggle |
| `filters` | Filters | System | |
| `market` | Market insights | System | |
| `contact/[listingId]` | Contact owner | System | |
| `viewing/[listingId]` | Request viewing | System | |
| `offer/[listingId]` | Make an offer | System | |
| `conversation/[id]` | Chat | System | Day separators and bubble tails from the previous iteration |
| `deal/[id]` | Deal workspace | Reworked | Teal stage card: step X of N progress (RTL aware), whose turn it is, link to listing; legal notice kept verbatim |
| `viewings` | My viewings | System | |
| `notifications`, `notification-settings` | Notifications | System | Invalid `direction` style replaced with web `dir` |
| `saved-searches/index`, `saved-searches/[id]` | Saved searches & alerts | System | Same `dir` fix |
| `services/index`, `services/request/[providerId]`, `services/referrals` | Services & referrals | System | |
| `settings`, `support` | Settings, help | System | |
| `owner/index` | Owner dashboard | Reworked | Owner journey from real account state, totals across listings, localized property identifiers |
| `owner/verify` | Identity verification | System | |
| `owner/property-new` | Property registration | System | Existing stepped flow kept (registration ≠ verification ≠ publication) |
| `owner/listing-new`, `owner/listing-edit/[id]` | Listing creation / edit | System | |
| `owner/listing/[id]` | Manage listing (inquiries, viewings, offers) | System | |
| `owner/performance/[id]` | Listing performance | System | |

## Website (`apps/web`)

| Route | Treatment | Notes |
|---|---|---|
| `/[locale]` | Reworked | Photographic hero with tagline and facts, latest homes, value, how it works, trust/provenance, FAQ, teal app section |
| `/[locale]/listings` | Reworked (previous iteration + system) | Community chips, purpose tabs, sort, photo cards |
| `/[locale]/listings/[id]` | Reworked | Photo mosaic / swipe gallery, financial hero, at-signing vs later bar, provenance table |
| `/[locale]/credits` | New (previous iteration) | Photo licences and attribution |
| Header / footer | Reworked | Vector mark, wordmark, Evo Space endorsement, independence line |
| SEO | Unchanged | Metadata, canonical, hreflang, sitemap, robots |

## Admin console (`apps/admin`)

| Page | Treatment |
|---|---|
| Shell (sidebar, MFA banner) | Reworked: teal sidebar, brand mark, grouped nav (presentation only) |
| Dashboard, Verification queue, Listings, Disputes, Duplicates, Users, Deals, Support, Service providers, Referrals, Audit log, Account security, Login | System: stat tiles, tables, buttons, focus ring |

Roles, permissions, MFA, audit and verification flows are untouched.

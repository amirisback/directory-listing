# Atomic Phases — KosLokal.id (Directory / Listing)

Brand: **KosLokal.id** — Portal Direktori Info Kos & Hunian Sewa (Yogyakarta & Bandung)

## Phase 1: Foundation, Cleanup & Design System
- Delete starter route `src/app/demo-encryption/`.
- Update `.env`, `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`, `next.config.ts` (safe SVG handling for `next/image`).
- Configure Clean Utility Teal & Amber tokens in `src/app/globals.css` (Light + Dark mode).
- Extend `src/dictionaries/id.json` & `src/dictionaries/en.json` with identical nested keys while preserving existing top-level keys (`common`, `nav`, `theme`, `home`, `metadata`, `error`, `footer`, `demo`).

## Phase 2: Data Model, Seed Data & Pure Utilities
- Create strict TypeScript types at `src/types/listing.ts`.
- Create realistic seed data in `src/data/`:
  - `locations.json` (Yogyakarta & Bandung + 10 areas)
  - `categories.json` (Putra, Putri, Campur, Eksklusif, Apartemen)
  - `facilities.json` (WiFi, AC, Kamar Mandi Dalam, Parkir Mobil, Dapur, Laundry, Akses 24 Jam, Water Heater)
  - `packages.json` (Gratis, Featured 30 Hari, Boost Top Area)
  - `listings.json` (18 full listings across both cities, featured/boosted/verified tiers, reviews, rules, specs)
- Implement `src/lib/listing-utils.ts` (URL query parsing/building, multi-filter, featured-priority sorting, pagination, Rupiah & slug helpers).
- Implement `src/lib/local-storage-listings.ts` (SSR-safe `localStorage` store + cross-component event sync for bookmarks & custom listings).
- Write unit tests in `src/lib/__tests__/listing-utils.test.ts`.

## Phase 3: Bespoke SVG Visual Assets & Core UI Components
- Generate 8 crisp architectural SVG illustrations in `public/images/` rendered via `next/image`.
- Create custom inline SVG icon library at `src/app/_components/icons.tsx` (zero new packages).
- Create shared components:
  - `site-header.tsx` (with live Tersimpan counter badge)
  - `site-footer.tsx` (local SEO area/category links)
  - `featured-badge.tsx` (Featured / Boost / Verified pills)
  - `listing-card.tsx` (distinct Featured highlight, bookmark toggle, facility icons)
  - `search-filter-bar.tsx` (homepage hero search form -> `/listing?...`)

## Phase 4: Application Routes
- `/` — Homepage (hero search, popular categories, Featured section, latest listings, area grid, monetization CTA).
- `/listing` — Directory explorer (sticky desktop filter sidebar, mobile `<dialog>` drawer, URL searchParams sync, sorting, pagination).
- `/listing/[slug]` — Detail page (dynamic metadata & `LodgingBusiness` JSON-LD, gallery, specs, facilities, rules, reviews, bookmark, WhatsApp/Phone CTA, client fallback for user-submitted listings).
- `/pasang-listing` — Package comparison (Gratis vs Featured 30 Hari vs Boost Top Area), live card preview, validated submission form saving to `localStorage`, and submitted listing manager.
- `/tersimpan` — Saved/favorited listings from `localStorage` + side-by-side comparison table.

## Phase 5: Tests, Verification & Git Push
- Update `e2e/app.test.ts` (remove `demo-encryption`, update manifest name to `"KosLokal.id"`) & `playwright/app.browser.ts`.
- Run `bun run format`, `bun run typecheck`, `bun run lint`, `bun test`, `bun run build`.
- Commit with `feat(directory): implement KosLokal.id kos directory & listing portal` and push to `origin master`.

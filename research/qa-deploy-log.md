# QA & Deployment Verification Log — Udaipur Farmhouse Intelligence

**Date:** `2026-12-06`  
**Agent:** `qa-deployer` (Wave 3B)  
**Repository:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse` (`origin/main`)  
**Next.js Version:** `15.5.29` (`force-dynamic` on `/`)  

---

## 1. Static & Production Build QA

| Check | Command | Result | Notes |
| --- | --- | --- | --- |
| TypeScript Check | `npx tsc --noEmit` | **PASS** | 0 errors |
| ESLint Check | `npm run lint` | **PASS** | `✔ No ESLint warnings or errors` |
| Production Build | `npm run build` | **PASS** | Clean build (`/` `264 kB` / `367 kB` First Load JS; `/_not-found` static) |
| Serverless File Tracing | `grep UDAIPUR_FARMHOUSE_REPORT.md .next/server/app/page.js.nft.json` | **PASS** | Added `outputFileTracingIncludes: { "/": ["./docs/UDAIPUR_FARMHOUSE_REPORT.md"] }` in `next.config.ts` so Vercel serverless `/` bundles the 87 KB report |

---

## 2. Runtime & Interactive Browser Smoke Test (Playwright Chromium)

Tested against production server (`npx next start -p 3010`, cleanly terminated after test) on **Desktop (`1440×900`)** and **Mobile (`390×844`)**.

| Check / Tab | Desktop (`1440×900`) | Mobile (`390×844`) | Verification Details |
| --- | --- | --- | --- |
| Console Errors | **PASS** (0) | **PASS** (0) | Zero `console.error` across all 7 tabs |
| Uncaught Page Errors | **PASS** (0) | **PASS** (0) | Zero `pageerror` events |
| Hydration Warnings | **PASS** (0) | **PASS** (0) | Zero React hydration mismatches |
| Horizontal Overflow | **PASS** (`1440/1440`) | **PASS** (`390/390`) | `document.documentElement.scrollWidth <= window.innerWidth + 4` |
| **Tab 1: Overview & Top-5** | **PASS** | **PASS** | Top-5 cards (`Delwara`, `Karanpur`, `Barapal`, `Iswal`, `Kurabad`), `₹1.50 Cr` KPI strip, Section 54/82 banner rendered |
| **Tab 2: Corridor Map** | **PASS** | **PASS** | `.leaflet-container` mounted (`910×678` desktop, `356×538` mobile), 43 interactive markers/overlays, Detail Drawer opens on click |
| **Tab 3: Scoring Matrix** | **PASS** | **PASS** | 6 weight sliders, preset re-ranking, Recharts SVG (`752×340` desktop, `316×340` mobile), CSV export button |
| **Tab 4: Units, CAPEX & Airbnb** | **PASS** | **PASS** | Mewar Bigha (`17,424` / `27,225` sq ft), Deferred Cowshed CAPEX (`₹41.13L` setup / `₹1.46 Cr` all-in at ₹1.05 Cr land), 0-cow OPEX (`₹32,000/mo`, `114.3%` HV Base offset) |
| **Tab 5: 30k Layout & Water** | **PASS** | **PASS** | Proportional SVG (17 SVGs), Wind-Rose toggle, Summer Water Budget `5,622 L/day` (0 cows) / `6,222 L/day` (8 cows), HDPE *talai* `46.1` / `40.1` days |
| **Tab 6: Water & Legal** | **PASS** | **PASS** | 18 villages, 13 vetoed pockets (including `Sakroda`), Statutory Accordion rendered |
| **Tab 7: Checklist & Report** | **PASS** | **PASS** | 20 checklist items persist across `page.reload()` via `localStorage`; Comprehensive Research Report viewer renders `docs/UDAIPUR_FARMHOUSE_REPORT.md` (`Delwara`, `Karanpur`, Download button) |

---

## 3. Vercel Configuration & Deployment Status

- **`vercel.json`:** Created minimal `{"framework": "nextjs"}` configuration.
- **`next.config.ts`:** Configured `outputFileTracingIncludes` for `/` to include `./docs/UDAIPUR_FARMHOUSE_REPORT.md`.
- **`VERCEL_TOKEN` Status:** Not set in VM environment (`VERCEL_TOKEN=UNSET`); skipped interactive `vercel` CLI login.
- **1-Click Vercel Import URL:**
  `https://vercel.com/new/import?s=https://github.com/shrimalivaibhav/UdaipurFarmHouse`

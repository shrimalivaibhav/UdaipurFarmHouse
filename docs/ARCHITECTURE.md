# Architecture & System Design — Udaipur Farmhouse Intelligence

**Current Version:** `v1.3.0-locked`  
**Framework:** Next.js 15.5 (App Router, TypeScript, Tailwind CSS, Recharts, React-Leaflet)  
**Hosting:** Vercel (`udaipur_farm_house`, auto-deploy from `origin/main`)

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    JSON["data/udaipur-farmhouse-data.json (v1.3.0-locked)\nSingle Source of Truth"]
    TYPES["src/types/farmhouse.ts\nStrict TS Contracts"]
    ENGINE["src/lib/dataset.ts\n8-Dim Scoring + BuyerConfig Engine + CSV Export"]
    SHELL["src/components/DashboardShell.tsx\n8 Tabs + URL Sync + BuyerConfig State"]
    BAR["src/components/BuyerConfigBar.tsx\nBudget Cap / No-Limit / Sq Ft / Airbnb / Cows"]
    REPORTMD["docs/UDAIPUR_FARMHOUSE_REPORT.md\nZero-Drift Markdown Report"]
    LOADER["src/lib/reportLoader.ts\nServer FS Loader"]

    JSON --> TYPES
    JSON --> ENGINE
    JSON -. "Programmatic zero-drift sync" .-> REPORTMD
    TYPES --> ENGINE
    ENGINE --> SHELL
    BAR <--> SHELL
    SHELL --> TABS["8 Interactive Dashboard Tabs\n(Overview, Map, Scoring, Candidate Plots,\nFinancials, Layout/Water, Explorer, Checklist)"]
    REPORTMD --> LOADER
    LOADER --> HOME["/ (Embedded Report in Tab 8)"]
    LOADER --> RPAGE["/report (Standalone Shareable Report)"]
    LOADER --> RAPI["/api/report (Raw MD & ?download=1)"]
```

---

## 2. Canonical Data Schema (`data/udaipur-farmhouse-data.json`)

| Top-Level Key | Description | Current Count / Scope |
|---|---|---|
| `metadata` | Project version (`1.3.0-locked`), Surajpole & Dabok ARP coordinates, locked buyer profile, roster summary, honesty disclaimer | 18 clean + 13 vetoed |
| `udaipurSchoolsDirectory` | Verified GPS directory of premier Udaipur CBSE schools across North, NW, West, East, Central, and South hubs | 14 verified CBSE schools |
| `candidatePlots` | Live audited public portal listings with linked `villageId`, asking price, area, implied ₹/sf, highlights, audit checks, and real URLs | 12 live listings |
| `scoringConfig` | `defaultWeights` (8 keys summing to `100`) and metadata/descriptions for all 8 scoring sliders | 8 dimensions |
| `topPicks` | Precomputed `overallTop5`, `hillValleyTop3`, `fertileFlatTop2`, `resaleTop5`, `schoolTop5` | 5 pick lists |
| `villages` | All 18 verified clean villages (`12 hill-valley`, `6 fertile-flat`), each with `ratesNormalized`, `scores` (8 keys), `resaleProfile` (4 sub-scores + exit months), `schoolProfile` (3 sub-scores + top-4 nearest schools), hydrogeology, legal/ESZ/AAI, and Airbnb net | 18 villages |
| `exclusionZones` | GeoJSON `Polygon` overlays (`HARD_VETO` / `ADVISORY_VETO` / `CAUTION`) including exact 20-vertex Sajjangarh ESZ | 7 GeoJSON polygons |
| `vetoedPockets` | Vetoed / excluded pockets with GPS pins, distance, category, and legal/environmental justification | 13 excluded pockets |
| `mewarAreaUnits` | Exact Mewar conversion factors (`17,424` Kachcha Bigha, `27,225` Pucca Bigha, `43,560` Acre) and tehsil conventions | 100% normalized |
| `statutoryFramework` | UDA Act 2023, Master Plan 2031, Rural/Urban Rules 2026, Section 42, ESZ/AAI, Homestay 2026, Section 54 / Section 82 LTCG, Feb 2026 stamp duty, official portals | Full statutory model |
| `hydrogeologyAndWaterBudget` | CGWB GWRA 2025 block audit, peak May–June daily water budget (`10.77 mm/day` evaporation), prismoidal HDPE *talai* (`13×11×3.5 m`) | Exact engineering spec |
| `setupCostingAndCapex` | Phase 0 BOQ presets (`₹41.13L` balanced deferred-cowshed baseline), dynamic unit rates, Phase 1–2 build roadmap | Interactive CAPEX |
| `airbnbAndOpexModel` | Integrated 2-key Airbnb P&L (Hill-Valley `₹36,589/mo`, Fertile-Flat `₹11,099/mo`) + whole-farm OPEX tiers (`0 / 5 / 8 / 10` cows) | Reconciled OPEX |
| `masterSiteLayout30k` | Zero-distortion 9-zone `200 × 150 ft` (`30,000 sq ft`) SW→NE wind-aware site layout complying with 1,000 sq m cap & 3.0 m setbacks | 9 SVG zones |
| `dueDiligenceChecklist` & `sources` | 5-phase pre-token-to-closing verification checklist + verified primary sources | Persisted in `localStorage` |

---

## 3. Dynamic Scoring & `BuyerConfig` Data Flow

`DashboardShell.tsx` holds a single global `buyerConfig: BuyerConfig` state controlled by `BuyerConfigBar.tsx`:

```ts
interface BuyerConfig {
  budgetUnlimited: boolean;   // false = ₹ cap | true = Non-Monetary (Budget Weight = 0%)
  totalBudgetLakhs: number;   // default 150 (₹1.50 Cr)
  targetSqft: number;         // default 30000 sq ft
  airbnbEnabled: boolean;     // true = Integrated 2-Key Wing | false = Private Only
  cowsCount: 0 | 5 | 8 | 10;  // default 0 (Deferred Years 3–5)
}
```

How each downstream subsystem responds in real time:
1. **`getEffectiveWeightsForConfig(config)`** selects the right 8-dimension weight vector across all 4 combinations of `budgetUnlimited × airbnbEnabled` (always summing to `100%`).
2. **`computeDynamicBudgetScore(village, config)`** recomputes each village's `budgetValue` score against the user's configured land budget & target plot sq ft (applying a `-14` penalty if a UDA village cannot clear the statutory `26,910 sq ft` / `2,500 sq m` single-farmhouse threshold).
3. **`OverviewTab`**, **`CorridorMapTab`**, **`ScoringMatrixTab`**, **`CandidatePlotsTab`**, **`FinancialsTab`**, and **`LayoutWaterTab`** all subscribe to `buyerConfig` so rankings, budget-fit badges, CAPEX totals, OPEX tiers, and cowshed phasing stay synchronized across every tab.

---

## 4. GIS & Map Architecture

- **Client-Only Rendering:** `CorridorLeafletMap.tsx` is loaded via `next/dynamic(..., { ssr: false })` inside `CorridorMapTab.tsx` to avoid Leaflet SSR `window` errors.
- **Zero-API-Key Tile Stack** (see [ADR-0003](ADR/0003-free-zero-key-gis-basemaps.md)):
  - `topo` (Default): Esri World Topo Map (`server.arcgisonline.com/.../World_Topo_Map`)
  - `osm`: OpenStreetMap Standard (`tile.openstreetmap.org`)
  - `satellite`: Esri World Imagery + Esri Reference Boundaries & Places overlay
- **Overlays:** 15 km / 30 km Surajpole rings, Dabok RWY 08/26 centerline (`072°/252°`), 7 GeoJSON exclusion polygons (converted `[lng, lat] → [lat, lng]`), 13 red vetoed pins, 18 clean village pins with 7 color modes (`composite`, `resale`, `schools`, `water`, `price`, `archetype`, `jurisdiction`), and free Google Maps URL deep links in the side drawer.

---

## 5. Standalone Report Publishing & Vercel Tracing

- `docs/UDAIPUR_FARMHOUSE_REPORT.md` is read at request time via `src/lib/reportLoader.ts` for:
  - `/` (embedded inside Tab 8 `ChecklistReportTab`)
  - `/report` (`src/app/report/page.tsx` + `src/components/StandaloneReportView.tsx` with sticky TOC, Copy Link, Print/PDF, Download `.md`, OpenGraph metadata)
  - `/api/report` (`src/app/api/report/route.ts` returning `text/markdown`, plus `Content-Disposition: attachment` when `?download=1`)
- **`next.config.ts`** explicitly declares `outputFileTracingIncludes` for `/`, `/report`, and `/api/report` pointing to `./docs/UDAIPUR_FARMHOUSE_REPORT.md` so Vercel bundles the markdown file inside serverless functions.

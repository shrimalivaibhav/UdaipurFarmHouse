# Udaipur Farmhouse Acquisition Intelligence

Decision-grade Mewar land selection platform, interactive Next.js 15 dashboard, and zero-drift investment & due-diligence report for acquiring a **25,000–35,000+ sq ft farmhouse** within **15–30 km of Udaipur Surajpole**.

- **Dataset Version:** `1.3.0-locked` ([`data/udaipur-farmhouse-data.json`](data/udaipur-farmhouse-data.json))
- **GitHub Repository:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse`
- **Vercel Project:** `udaipur_farm_house` (auto-deploys from `main`)
  - `/` — Interactive 8-Tab Acquisition Dashboard
  - `/report` — Shareable Standalone Investment & Due-Diligence Report (sticky TOC, Copy Link, Print/PDF, Download `.md`)
  - `/api/report` — Raw Markdown endpoint (`?download=1` triggers file download)

---

## Key Capabilities

1. **8-Dimension Live Weighted Scoring Engine (`18 Clean Villages`)**
   - Evaluates **12 Aravalli Hill-Valley** + **6 Water-Rich Fertile-Flat** villages after hard-vetoing **13 contaminated, ESZ-encumbered, or high-risk pockets** (with **7 GeoJSON exclusion polygons**).
   - Default weights (`100%`): **Water Security `24%`** • **Legal & Title Clarity `19%`** • **Budget & Size Fit `15%`** • **Resalability & Exit Liquidity `11%`** • **Udaipur School Nearness `9%`** • **Full-Time Livability `8%`** • **Airbnb & Scenic Appeal `8%`** • **Organic Soil `6%`**.
   - Includes **6 one-click scoring presets**: *Balanced Default*, *Money-No-Object (`Budget = 0%`)*, *Resale & Exit Focus*, *Family & Top Schools*, *Water-First Farming*, and *Airbnb & Retreat*.
2. **Global Configurable Parameters (`BuyerConfigBar`)**
   - Top bar adjusts the entire dashboard live: **Budget Cap** (`₹1.00 Cr – ₹5.00 Cr` OR **`No Limit / Non-Monetary`**), **Target Plot Size** (`20,000 – 50,000 sq ft`), **Airbnb Model** (`Integrated 2-Key Wing` vs `Private Residence Only`), and **Cowshed Phasing** (`0 Cows / Deferred Yrs 3–5` vs `5 / 8 / 10 Cows`).
3. **Resalability & Udaipur School Matrices**
   - **Resalability Matrix:** 4-pillar exit liquidity score (`Buyer Pool 35%`, `Highway Visibility 25%`, `Title Transferability 25%`, `Ticket Flexibility 15%`), estimated time-to-sell (`3–6 mo` to `14–24 mo`), and primary buyer pool.
   - **Udaipur Schools Matrix:** Corridor-routed morning drive times to **14 verified premier Udaipur CBSE schools** (*Witty Sukher, Seedling Sapetia, DPS Bhuwana, Rockwoods, Ryan, The Study Badi, MDS Pratap Nagar, KV-1, St. Paul's, CPS, St. Anthony's Govardhan Vilas NH-48, Central Academy Hiran Magri, MMPS City Palace, St. Mary's Fatehpura*) + school-bus feasibility.
4. **Verified Live Candidate Plots (`12 Real Leads`)**
   - Audited public portal listings across Delwara, Iswal, Barapal, Ghasiyar, Karanpur, Khemli, and Alsigarh with budget-fit tagging, village intelligence badges, mandatory pre-token checks, and a 6-question first-call broker audit script.
5. **Interactive Zero-API-Key GIS Corridor Map**
   - React-Leaflet map with **Esri World Topo** (default), **OpenStreetMap Roads**, and **Esri World Imagery + Reference Labels** (zero API keys required), 15 km / 30 km Surajpole rings, Dabok Airport RWY 08/26 axis, 7 GeoJSON red-zone polygons (including 20-vertex Sajjangarh ESZ), 13 vetoed pins, 7 pin color modes (including *Resalability* & *School Nearness*), and free Google Maps deep links.
6. **Mewar Area-Unit Converter, CAPEX Simulator & 30,000 sq ft Wind-Aware Layout**
   - Normalizes Kachcha Bigha (`17,424 sq ft`) vs Pucca Bigha (`27,225 sq ft`) vs Acre (`43,560 sq ft`), models Rajasthan Feb 2026 stamp duty, Phase 0 setup BOQ (`₹41.13L` deferred-cowshed baseline), integrated Airbnb P&L, 9-zone SW→NE wind-aware site layout, and peak May–June prismoidal HDPE *talai* (`13×11×3.5 m = 263,667 L`) water budget.

---

## Current Canonical Rankings (`v1.3.0-locked`)

| Dimension | #1 | #2 | #3 | #4 | #5 |
|---|---|---|---|---|---|
| **Overall 8-Factor** (`₹1.50 Cr`) | **Delwara** (`86.4`) | **Iswal** (`80.7`) | **Barapal** (`78.8`) | **Ghasiyar** (`77.6`) | **Karanpur** (`77.4`) |
| **Non-Monetary** (`Budget = 0%`) | **Delwara** (`85.1`) | **Iswal** (`78.4`) | **Nagda–Bagela** (`77.3`, `+7`) | **Barapal** (`76.1`) | **Karanpur** (`75.1`) |
| **Resalability & Exit** | **Delwara** (`88`, `3–6m`) | **Iswal** (`86`, `3–6m`) | **Barapal** (`81`, `4–8m`) | **Bhatewar** (`80`, `5–9m`) | **Kailashpuri** (`80`, `4–8m`) |
| **Udaipur School Nearness** | **Kaya** (`92`, `14m`) | **Kailashpuri** (`92`, `19m`) | **Ghasiyar** (`91`, `19m`) | **Nagda–Bagela** (`91`, `19m`) | **Iswal** (`91`, `20m`) |

---

## Dashboard Tabs

| # | Tab | Component | Focus |
|---:|---|---|---|
| 1 | **Overview & Top-5** | `src/components/tabs/OverviewTab.tsx` | Executive KPIs, Non-Monetary insights, LTCG caution, filterable/sortable 18-village cards |
| 2 | **Corridor Map** | `src/components/tabs/CorridorMapTab.tsx` | Interactive Leaflet GIS map, 7 exclusion polygons, 7 pin color modes, detail side drawer |
| 3 | **Scoring Matrix** | `src/components/tabs/ScoringMatrixTab.tsx` | 8 live sliders, 6 presets, 8-axis radar, Combined / Resalability / Schools matrices, CSV export |
| 4 | **Candidate Plots** | `src/components/tabs/CandidatePlotsTab.tsx` | 12 live audited plot listings, dynamic budget/area matching, 6-question first-call broker script |
| 5 | **Units, CAPEX & Airbnb** | `src/components/tabs/FinancialsTab.tsx` | Mewar Bigha converter, Phase 0 CAPEX simulator, stamp duty, whole-farm OPEX & Airbnb offset |
| 6 | **30k Layout & Water** | `src/components/tabs/LayoutWaterTab.tsx` | 9-zone wind-aware 30,000 sq ft SVG plan, May–June water budget & prismoidal *talai* calculator |
| 7 | **Water & Legal** | `src/components/tabs/RiskExplorerTab.tsx` | CGWB 2025 block audit, Rural/Urban 2026 conversion rules, Section 42, ESZ/AAI, 13 vetoed pockets |
| 8 | **Checklist & Report** | `src/components/tabs/ChecklistReportTab.tsx` | Interactive localStorage due-diligence checklist, official Rajasthan portals, embedded report |

---

## Local Development & Verification

```bash
npm install
npm run dev          # Starts Next.js dev server on http://localhost:3000

# Mandatory pre-commit verification gate (0 errors required)
npx tsc --noEmit && npm run lint && npm run build
```

---

## Documentation & Governance Map

| Document | Purpose |
|---|---|
| [`docs/UDAIPUR_FARMHOUSE_REPORT.md`](docs/UDAIPUR_FARMHOUSE_REPORT.md) | Complete zero-drift investment, hydrogeology, legal, CAPEX, resale, schools & candidate-plots report (rendered at `/report`) |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System architecture, data schema, `BuyerConfig` flow, GIS basemap stack & Vercel file tracing |
| [`docs/ADR/README.md`](docs/ADR/README.md) | Architecture & Domain Decision Records (`0001`–`0005`) capturing why every key decision was made |
| [`GEMINI.md`](GEMINI.md) | Gemini / Antigravity project memory, locked constraints & mandatory doc-sync contract |
| [`AGENT.md`](AGENT.md) | Universal AI agent operating handbook & pre-commit documentation checklist |
| [`STATE.md`](STATE.md) & [`state.json`](state.json) | Current release ledger, dataset version, deployment metadata & historical swarm sign-off log |
| [`research/`](research/) | Primary Wave 1–4 research artifacts & Critique Gate 1 (`PASS`) / Gate 2 (`SIGN-OFF`) logs |

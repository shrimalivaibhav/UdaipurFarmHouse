# Udaipur Farmhouse Land Selection — Project State Ledger

**Last Updated:** 2026-12-06  
**Project Root:** `/home/antigravity/Projects/UdaipurFarmHouse`  
**Canonical Dataset Version:** `v1.3.0-locked` (`data/udaipur-farmhouse-data.json`)  
**Status:** Production Live & Auto-Deploying on Vercel (`udaipur_farm_house`)

---

## Release History & Milestones

| Version | Highlights | Status |
|---|---|---|
| `v1.0.0-locked` | 4-Wave Research Swarm + Critique Gate 1 (`PASS`) + Critique Gate 2 (`SIGN-OFF`): 18 clean villages, 13 vetoed pockets, 7 GeoJSON polygons, 7-tab Next.js dashboard, 88 KB report | Shipped |
| `v1.0.1` | Published standalone shareable `/report` page (sticky TOC, Copy Link, Print/PDF, Download `.md`) & `/api/report` with Vercel `outputFileTracingIncludes` | Shipped (`92400a4`) |
| `v1.0.2` | Added global `BuyerConfigBar` (configurable Budget Cap / No-Limit Non-Monetary mode, Plot Sq Ft, Airbnb toggle, Cowshed phasing) + Report Sec 1.4 | Shipped (`2bd6a42`) |
| `v1.0.3` | Replaced Carto Positron (API key block) with free zero-API-key Esri World Topo, OSM Standard & Esri Satellite + Reference Labels + Google Maps deep links | Shipped (`e71d7ea`) |
| `v1.2.0-locked` | Upgraded to **8-Dimension Weighted Model** adding **Resalability & Exit Liquidity (`11%`)** + **Udaipur School Availability & Nearness (`9%`, 14 verified CBSE schools)**, dedicated Resale & Schools matrices, 6 presets, card badges, map color modes & Report Sec 4.4–4.5 | Shipped (`61df7eb`) |
| `v1.3.0-locked` | Added **12 real audited live candidate plots** (`candidatePlots`), new **Tab 4: Candidate Plots** (`CandidatePlotsTab.tsx`) with dynamic budget/area matching & 6-question first-call broker script + Report Sec 4.6 | Shipped (`939e12d`) |
| `v1.3.1-docs` | Added `README.md`, `GEMINI.md`, `AGENT.md`, `AGENTS.md`, `docs/ARCHITECTURE.md`, and `docs/ADR/0001–0005` for cross-conversation context & mandatory doc-sync governance | Current |

---

## Current Production Snapshot (`v1.3.0-locked`)
- **GitHub Repo:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse` (`main`)
- **Vercel Project:** `udaipur_farm_house` (routes: `/` 8-Tab Dashboard, `/report` Standalone Report, `/api/report` Raw MD / `?download=1`)
- **Clean Roster:** 18 villages (`12 hill-valley` + `6 fertile-flat`) | **Vetoed / Excluded:** 13 pockets (`7 GeoJSON polygons`)
- **Top-5 Overall (8-Factor Default):** `#1 Delwara (86.4)`, `#2 Iswal (80.7)`, `#3 Barapal (78.8)`, `#4 Ghasiyar (77.6)`, `#5 Karanpur (77.4)` *(Top-2 Fertile-Flat: Karanpur & `#6 Bhatewar 75.8`)*
- **Top-5 Non-Monetary (`Budget = 0%`):** `#1 Delwara (85.1)`, `#2 Iswal (78.4)`, `#3 Nagda–Bagela (77.3, +7)`, `#4 Barapal (76.1)`, `#5 Karanpur (75.1)`
- **Top-5 Resalability:** `#1 Delwara (88, 3–6m)`, `#2 Iswal (86, 3–6m)`, `#3 Barapal (81, 4–8m)`, `#4 Bhatewar (80, 5–9m)`, `#5 Kailashpuri (80, 4–8m)`
- **Top-5 Udaipur Schools:** `#1 Kaya (92, 14m)`, `#2 Kailashpuri (92, 19m)`, `#3 Ghasiyar (91, 19m)`, `#4 Nagda–Bagela (91, 19m)`, `#5 Iswal (91, 20m)`
- **Candidate Plots:** 12 real verified public portal leads across Delwara, Iswal, Barapal, Ghasiyar, Karanpur, Khemli, and Alsigarh

---

## Historical Wave 1–4 Swarm Roster (All Workers Completed & Terminated)

| Wave | Worker | Status | Exclusive Files |
|---|---|---|---|
| Wave 1 | `zoning-legal`, `water-terrain`, `market-airbnb`, `setup-costing` | `verified` (killed) | `research/*.md`, `research/*.json` |
| Wave 2 | `research-critic` | `verified` — `PASS` (killed) | `research/critique-gate-1.md` |
| Wave 3A | `report-author`, `dashboard-dev` | `verified` (killed) | `docs/UDAIPUR_FARMHOUSE_REPORT.md`, `src/**` |
| Wave 3B | `qa-deployer` | `verified` (killed) | `vercel.json`, `research/qa-deploy-log.md` |
| Wave 4 | `build-report-critic` | `verified` — `SIGN-OFF` (killed) | `research/critique-gate-2.md` |

## NEXT_ACTION
Maintain zero-drift governance per [`GEMINI.md`](GEMINI.md) and [`AGENT.md`](AGENT.md) on any future enhancements (e.g., refreshing live candidate listings or recording field-visit results).

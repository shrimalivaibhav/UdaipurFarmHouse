# GEMINI.md — Project Context & Mandatory Documentation Rules

> **Read this file at the start of every new conversation in `UdaipurFarmHouse`.**  
> Also read [`AGENT.md`](AGENT.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) before modifying code, data, or reports.

---

## 1. Project Identity & Live Deployment
- **Repository:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse` (`main` branch)
- **Local Workspace:** `/home/antigravity/Projects/UdaipurFarmHouse`
- **Vercel Project:** `udaipur_farm_house` (auto-deploys on every push to `origin/main`)
- **Live Routes:**
  - `/` — 8-Tab Next.js 15 Interactive Dashboard
  - `/report` — Standalone Shareable Report (rendered from `docs/UDAIPUR_FARMHOUSE_REPORT.md`)
  - `/api/report` — Raw Markdown API (`?download=1` downloads `.md`)
- **Single Source of Truth:** `data/udaipur-farmhouse-data.json` (currently **`v1.3.0-locked`**)

---

## 2. Locked Buyer Profile & Domain Non-Negotiables
1. **Buyer Category:** Indian Resident, **General / OBC** — **Section 42 SC/ST khatedari transfers are strictly excluded** (void *ab initio* in Rajasthan).
2. **Default Configuration (Editable Live via `BuyerConfigBar`):**
   - Budget: **₹1.50 Cr all-in** (`₹1.05 Cr` target land + `₹41.13L` balanced Phase 0 setup), toggleable to **No Limit (Non-Monetary / `Budget = 0%`)** or any custom ₹ Cr cap.
   - Plot Size: **30,000 sq ft** target (`25k–35k` sweet spot; `20k–50k` configurable).
   - Airbnb: **Integrated 2-key wing** inside main family house (toggleable to *Private Residence Only*).
   - Cowshed: **Deferred to Years 3–5** (`0 Cows` default; `5 / 8 / 10 Cows` toggleable; E/SE downwind pad + SE service gate reserved on Day 1).
   - Funding / Tax Trigger: Sale of **3BHK residential flat in Cyberzon** → **Section 54 / Income-tax Act, 2025 Section 82 LTCG** caution MUST stay prominent (raw land alone = ₹0 exemption; habitable house within 3 years + CGAS before ITR due date).
3. **Hard-Vetoed Zones (NEVER recommend even with unlimited budget):**
   - **Sajjangarh ESZ** (Sept 2026 Raj HC demolition orders even on pre-2017 pattas)
   - **Fateh Sagar / Pichola / Badi / Madar Green Zone-1** (July 2026 *Vikas Modi* HC ruling)
   - **Toxic / Mining / Industrial Groundwater Plumes:** Debari–Bichhri, Madri–Kaladwas, Ayad–Udaisagar, **Sakroda** (hard-vetoed in Critique Gate 1), Umarda–Jhamarkotra (fluorosis), Tidi/Zawar (heavy metals)
   - **Urban-Fringe / Airport Noise / Speculative Pockets:** Airport/Dabok/Dhooni Mata corridor (RWY 08/26 jet noise + urban land rates), Amberi (10 km urban-fringe `₹800–1,800/sf` + OE Bargaon + UDA urban rules).
4. **Strict Honesty Mandate:**
   - **ZERO invented Khasra numbers, ZERO fabricated seller phone numbers, ZERO fake listings.**
   - Every listing in `candidatePlots` MUST link to a real verified public portal URL with explicit pre-token verification checks.
   - Drive times and market rates must always be labeled as indicative estimates to verify on-ground (*Apna Khata*, *BhuNaksha*, VES survey, school transport desks).
5. **Technical Non-Negotiables:**
   - **NEVER reintroduce Carto basemaps** (`carto.com/basemaps/apikey` fails on Vercel). Keep zero-API-key **Esri World Topo**, **OSM Standard**, and **Esri World Imagery + Reference Labels** + free Google Maps deep links (see [`docs/ADR/0003-free-zero-key-gis-basemaps.md`](docs/ADR/0003-free-zero-key-gis-basemaps.md)).
   - **NEVER remove `outputFileTracingIncludes`** in `next.config.ts` — Vercel serverless routes (`/`, `/report`, `/api/report`) depend on it to bundle `./docs/UDAIPUR_FARMHOUSE_REPORT.md`.

---

## 3. Mandatory Documentation & Zero-Drift Contract (EVERY Change!)

Whenever you modify **data, scoring weights, villages, candidate plots, UI tabs, routes, APIs, map layers, or architectural decisions**, you **MUST** complete all 6 steps before committing:

1. **Canonical Data First:** Update `data/udaipur-farmhouse-data.json` and bump `metadata.version` (e.g., `1.3.0-locked` → `1.4.0-locked`). Verify sums (`defaultWeights` sum = `100`) and referential integrity (`candidatePlots[].villageId` exists in `villages[]`).
2. **Types & Logic Sync:** Update `src/types/farmhouse.ts`, `src/lib/dataset.ts` (including `NON_MONETARY_WEIGHTS`, `getEffectiveWeightsForConfig`, `SCORING_PRESETS`, and `exportRankedVillagesToCsv`), and UI tabs.
3. **Zero-Drift Report Sync:** Programmatically regenerate or update the corresponding sections in `docs/UDAIPUR_FARMHOUSE_REPORT.md` from `data/udaipur-farmhouse-data.json` so `/report` and `/` show **identical numbers, ranks, and listings**.
4. **Docs & README Sync:** Update **`README.md`**, **`docs/ARCHITECTURE.md`**, **`STATE.md`**, and **`state.json`** whenever tabs, schema fields, counts, rankings, or routes change.
5. **ADR Sync:** For any non-trivial architectural, scoring-model, exclusion-zone, or external-provider decision, add a new numbered record in **`docs/ADR/000N-<slug>.md`** and register it in **`docs/ADR/README.md`**.
6. **Build & Push Gate:** Run:
   ```bash
   npx tsc --noEmit && npm run lint && npm run build
   ```
   Confirm **0 errors** before `git commit` and `git push origin main`.

---

## 4. Quick Reference Map
- Canonical JSON: [`data/udaipur-farmhouse-data.json`](data/udaipur-farmhouse-data.json)
- TypeScript Schema: [`src/types/farmhouse.ts`](src/types/farmhouse.ts)
- Scoring & Config Engine: [`src/lib/dataset.ts`](src/lib/dataset.ts)
- Dashboard Shell (8 Tabs): [`src/components/DashboardShell.tsx`](src/components/DashboardShell.tsx)
- Architecture Spec: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Decision Records: [`docs/ADR/README.md`](docs/ADR/README.md)
- Universal Agent Playbook: [`AGENT.md`](AGENT.md)

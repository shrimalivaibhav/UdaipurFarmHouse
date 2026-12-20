# Udaipur Farmhouse — Universal Agent Rules (`AGENTS.md`)

## 1. Domain, Legal & Technical Non-Negotiables
- **Single Canonical JSON:** `data/udaipur-farmhouse-data.json` (`v1.3.0-locked`) drives the 8-tab Next.js 15 dashboard (`/`), `/report`, and `/api/report`. Never hardcode rankings, rates, or plot metrics in UI or prose.
- **Statutory & Geographic Exclusions (`ADR-0004`):** Exclude Rajasthan **Section 42 SC/ST khatedari** transfers and keep **Section 54 / IT Act 2025 Section 82 LTCG** habitable-house & CGAS cautions prominent. Never recommend hard-vetoed zones: **Sajjangarh ESZ**, **Fateh Sagar/Pichola/Badi/Madar Green Zone-1**, contamination plumes (**Debari–Bichhri, Madri–Kaladwas, Ayad–Udaisagar, Sakroda, Umarda–Jhamarkotra, Tidi/Zawar**), or **Dabok RWY 08/26 / Amberi**.
- **Honesty & Technical Locks (`ADR-0003`, `ADR-0005`):** Zero fabricated Khasra numbers, contacts, or fake listings—every `candidatePlots` entry requires a live public URL. Never use Carto basemaps (use zero-key Esri/OSM); keep `outputFileTracingIncludes` in `next.config.ts`; normalize Mewar Bigha to sq ft + hectares; route SW SH-50 hill villages via Sisarma/Nai (`24.5585, 73.6435`).

## 2. Mandatory 6-Step Zero-Drift Sync Gate
1. Update `data/udaipur-farmhouse-data.json` (bump `metadata.version`, verify `defaultWeights` sum = `100` & `villageId` FKs).
2. Sync `src/types/farmhouse.ts` & `src/lib/dataset.ts`.
3. Regenerate/sync `docs/UDAIPUR_FARMHOUSE_REPORT.md` for 100% `/` vs `/report` parity.
4. Sync [`README.md`](./README.md), [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), [`STATE.md`](./STATE.md), and `state.json`.
5. Add sequential `docs/ADR/000N-<slug>.md` + index in [`docs/ADR/README.md`](./docs/ADR/README.md) (extended handbook in [`AGENT.md`](./AGENT.md)).
6. Pass `npx tsc --noEmit && npm run lint && npm run build` with 0 errors.

## OKF Persistent Brain Bridge
- When an OKF v0.3 knowledge vault (`~/.gemini/brain`) is mounted locally, consult `projects/udaipur-farmhouse/index.md` and `domains/index.md` (via `okf_search` / `okf_for_path` MCP or `brain-okf`) before architectural or governed-file changes, keeping all commits in this public repository strictly technical and free of private context.

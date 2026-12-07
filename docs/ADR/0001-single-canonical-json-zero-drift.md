# ADR-0001: Single Canonical JSON & Zero-Drift Report Sync

- **Status:** Accepted
- **Date:** 2026-12-06
- **Current Dataset Version:** `v1.3.0-locked`

## Context
This project maintains both an interactive Next.js 15 dashboard (`/`) and an exhaustive shareable Markdown report (`docs/UDAIPUR_FARMHOUSE_REPORT.md`, served at `/report` and `/api/report`). Early multi-agent workflows showed how easy it is for numbers (composite ranks, Mewar bigha conversions, Dabok ARP distances, BOQ totals) to drift between prose reports and React UI components when maintained separately.

## Decision
1. **`data/udaipur-farmhouse-data.json` is the sole canonical source of truth.** Every village score, normalized rate, resale metric, school distance, exclusion polygon, vetoed pocket, CAPEX preset, OPEX tier, 9-zone site layout, and live candidate plot lives in this JSON file.
2. **Type-safe consumption:** `src/types/farmhouse.ts` enforces strict TypeScript contracts and `src/lib/dataset.ts` exposes derived utilities (`evaluateVillagesForConfig`, `exportRankedVillagesToCsv`, etc.).
3. **Programmatic report generation/sync:** Whenever `data/udaipur-farmhouse-data.json` changes, all affected tables and rankings in `docs/UDAIPUR_FARMHOUSE_REPORT.md` are regenerated programmatically from the JSON file.
4. **Vercel file tracing:** `next.config.ts` binds `./docs/UDAIPUR_FARMHOUSE_REPORT.md` into `/`, `/report`, and `/api/report` via `outputFileTracingIncludes` so serverless functions always serve the exact latest committed report.

## Consequences
- **Pros:** Zero drift across `/`, `/report`, `/api/report`, and CSV exports; instant auditability; simple version bumps (`1.0.0` → `1.2.0` → `1.3.0-locked`).
- **Discipline Required:** Agents must never hand-edit village scores or rankings directly in React components or report Markdown without updating `data/udaipur-farmhouse-data.json` first.

# Udaipur Farmhouse Land Selection — Swarm State Ledger

**Last Updated:** 2026-12-06
**Project Root:** `/home/antigravity/Projects/UdaipurFarmHouse`
**CURRENT_WAVE:** Wave 3B — QA Verification, Browser Smoke Test & Vercel Deployment
**Model Mapping:**
- Coordinator (`Carbon — High`): `gemini-4-carbon-high` (current coordinator)
- `Neon — High`: `gemini-4-neon-high`
- `Neon — Medium`: `gemini-4-neon-medium`
- `Hydrogen — Medium`: `gemini-4-hydrogen-medium`

## Worker Roster & Status

| Wave | Worker | Model | Status | Exclusive Files |
|---|---|---|---|---|
| Coordinator | `coordinator` | `gemini-4-carbon-high` | `running` | `STATE.md`, `state.json`, `data/udaipur-farmhouse-data.json`, `src/types/farmhouse.ts` |
| Wave 1 | `zoning-legal` | `gemini-4-neon-high` | `verified` (killed) | `research/zoning-legal.md`, `research/zoning-legal.json` |
| Wave 1 | `water-terrain` | `gemini-4-neon-high` | `verified` (killed) | `research/water-terrain.md`, `research/water-terrain.json` |
| Wave 1 | `market-airbnb` | `gemini-4-neon-medium` | `verified` (killed) | `research/market-airbnb.md`, `research/market-airbnb.json` |
| Wave 1 | `setup-costing` | `gemini-4-neon-medium` | `verified` (killed) | `research/setup-costing.md`, `research/setup-costing.json` |
| Wave 2 | `research-critic` | `gemini-4-neon-high` | `verified` (PASS — killed) | `research/critique-gate-1.md` |
| Wave 3A | `report-author` | `gemini-4-neon-medium` | `verified` (killed) | `docs/UDAIPUR_FARMHOUSE_REPORT.md` |
| Wave 3A | `dashboard-dev` | `gemini-4-neon-high` | `done` | `src/**`, `app/**`, `public/**`, `package.json`, `next.config.*`, `tsconfig.json` |
| Wave 3B | `qa-deployer` | `gemini-4-hydrogen-medium` | `running` | `vercel.json`, `research/qa-deploy-log.md` |
| Wave 4 | `build-report-critic` | `gemini-4-neon-high` | `pending` | `research/critique-gate-2.md` |

## Artifacts & Deployments
- **GitHub Repo URL:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse`
- **Vercel URL:** `pending`
- **Canonical Dataset:** `data/udaipur-farmhouse-data.json` (`LOCKED` — 18 villages: 12 hill-valley + 6 fertile-flat; Top-5: Delwara, Karanpur, Barapal, Iswal, Kurabad)
- **Report:** `docs/UDAIPUR_FARMHOUSE_REPORT.md` (`DONE` — 522 lines, 88 KB, zero-drift verified)

## Open Critique Items
- Critique Gate 1: **PASSED**. Awaiting Wave 3B QA smoke test + deploy before Critique Gate 2 (`build-report-critic`).

## NEXT_ACTION
Await `qa-deployer` verification & deployment log (`research/qa-deploy-log.md`), commit Checkpoint 3, and launch Wave 4 (`build-report-critic`) for final SIGN-OFF.

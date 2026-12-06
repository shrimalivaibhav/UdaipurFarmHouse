# Udaipur Farmhouse Land Selection — Swarm State Ledger

**Last Updated:** 2026-12-06
**Project Root:** `/home/antigravity/Projects/UdaipurFarmHouse`
**CURRENT_WAVE:** Wave 2 — Critique Gate 1 (`research-critic` Auditing Wave 1)
**Model Mapping:**
- Coordinator (`Carbon — High`): `gemini-4-carbon-high` (current coordinator)
- `Neon — High`: `gemini-4-neon-high`
- `Neon — Medium`: `gemini-4-neon-medium`
- `Hydrogen — Medium`: `gemini-4-hydrogen-medium`

## Worker Roster & Status

| Wave | Worker | Model | Status | Exclusive Files |
|---|---|---|---|---|
| Coordinator | `coordinator` | `gemini-4-carbon-high` | `running` | `STATE.md`, `state.json`, `data/udaipur-farmhouse-data.json`, `src/types/farmhouse.ts` |
| Wave 1 | `zoning-legal` | `gemini-4-neon-high` | `done` | `research/zoning-legal.md`, `research/zoning-legal.json` |
| Wave 1 | `water-terrain` | `gemini-4-neon-high` | `done` | `research/water-terrain.md`, `research/water-terrain.json` |
| Wave 1 | `market-airbnb` | `gemini-4-neon-medium` | `done` | `research/market-airbnb.md`, `research/market-airbnb.json` |
| Wave 1 | `setup-costing` | `gemini-4-neon-medium` | `done` | `research/setup-costing.md`, `research/setup-costing.json` |
| Wave 2 | `research-critic` | `gemini-4-neon-high` | `running` | `research/critique-gate-1.md` |
| Wave 3A | `report-author` | `gemini-4-neon-medium` | `pending` | `docs/UDAIPUR_FARMHOUSE_REPORT.md` |
| Wave 3A | `dashboard-dev` | `gemini-4-neon-high` | `pending` | `src/**`, `app/**`, `public/**`, `package.json`, `next.config.*`, `tsconfig.json` |
| Wave 3B | `qa-deployer` | `gemini-4-hydrogen-medium` | `pending` | `vercel.json`, `research/qa-deploy-log.md` |
| Wave 4 | `build-report-critic` | `gemini-4-neon-high` | `pending` | `research/critique-gate-2.md` |

## Artifacts & Deployments
- **GitHub Repo URL:** `https://github.com/shrimalivaibhav/UdaipurFarmHouse`
- **Vercel URL:** `pending`
- **Canonical Dataset:** `data/udaipur-farmhouse-data.json` (`pending`)
- **Report:** `docs/UDAIPUR_FARMHOUSE_REPORT.md` (`pending`)

## Open Critique Items
- Awaiting Critique Gate 1 audit (`research/critique-gate-1.md`).

## NEXT_ACTION
Await `research-critic` verdict (`PASS` or `REVISE`), resolve any Wave 1 discrepancies (max 2 loops), lock `data/udaipur-farmhouse-data.json` + `src/types/farmhouse.ts`, kill Wave 1–2 workers, and launch Wave 3A.

# AGENT.md — Universal Agent Operating Handbook & Doc-Sync Policy

This handbook applies to **all AI coding agents, subagents, and human contributors** working in `UdaipurFarmHouse`. Its goal is to ensure **zero context loss across conversations** and **zero drift** across code, data, reports, and architecture docs.

---

## 1. Cold-Start Orientation (Read First on Every New Session)
Before making edits in a fresh conversation, inspect these 4 files in order:
1. [`GEMINI.md`](GEMINI.md) — Locked buyer constraints, non-negotiables & doc-sync contract.
2. [`README.md`](README.md) — Current version, rankings, dashboard tabs & routes.
3. [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Data pipeline, schema, `BuyerConfig` flow & GIS stack.
4. [`STATE.md`](STATE.md) & [`docs/ADR/README.md`](docs/ADR/README.md) — Latest shipped release state and past architectural decisions (so settled decisions aren't accidentally reversed).

---

## 2. Single Source of Truth & Anti-Drift Rules

```
data/udaipur-farmhouse-data.json   (CANONICAL SOURCE OF TRUTH)
        │
        ├──► src/types/farmhouse.ts          (Strict TypeScript contracts)
        ├──► src/lib/dataset.ts              (Dynamic weights, presets, CSV export)
        ├──► src/components/tabs/*.tsx       (8 Interactive Dashboard Tabs)
        └──► docs/UDAIPUR_FARMHOUSE_REPORT.md (Programmatically synced → /report & /api/report)
```

**Rule:** Never hardcode village rankings, land rates, water scores, resale exit windows, school drive times, or candidate plot figures inside React components or prose if they belong in `data/udaipur-farmhouse-data.json`. Always derive UI displays from `dataset` and regenerate report tables directly from the JSON file via script.

---

## 3. Mandatory Documentation Update Matrix

Use this checklist before finalizing ANY PR or commit:

| If You Changed… | You MUST Also Update… |
|---|---|
| `data/udaipur-farmhouse-data.json` (scores, villages, plots, costs, schema) | `metadata.version`, `src/types/farmhouse.ts`, `src/lib/dataset.ts`, `docs/UDAIPUR_FARMHOUSE_REPORT.md`, `README.md` (if rankings/counts changed), `STATE.md`, `state.json` |
| Scoring dimensions, weights, presets, or `BuyerConfig` | `src/lib/dataset.ts` (`NON_MONETARY_WEIGHTS`, `getEffectiveWeightsForConfig`, `SCORING_PRESETS`, CSV export), `docs/UDAIPUR_FARMHOUSE_REPORT.md` (Sec 1.2–1.4, Sec 4), `docs/ARCHITECTURE.md`, and add/update an ADR in `docs/ADR/` |
| Dashboard tabs, routes, or map basemaps/layers | `README.md`, `docs/ARCHITECTURE.md`, `STATE.md`, and add an ADR in `docs/ADR/` if changing external providers or routing |
| Geographic exclusions, legal rules, or statutory constraints | `data/udaipur-farmhouse-data.json` (`exclusionZones` / `vetoedPockets` / `statutoryFramework`), `docs/UDAIPUR_FARMHOUSE_REPORT.md` (Sec 2), `docs/ADR/0004-geographic-exclusions-and-statutory-guardrails.md`, `GEMINI.md` |
| Candidate plot leads (`candidatePlots`) | `data/udaipur-farmhouse-data.json`, `docs/UDAIPUR_FARMHOUSE_REPORT.md` (Sec 4.6), `README.md` / `STATE.md` lead counts — **verify every URL is real & live** |

---

## 4. Verification & Release Gate (Required Before Push)

Run inside `/home/antigravity/Projects/UdaipurFarmHouse`:

```bash
# 1. Data & zero-drift sanity checks (example)
python3 -c '
import json
d = json.load(open("data/udaipur-farmhouse-data.json"))
assert sum(d["scoringConfig"]["defaultWeights"].values()) == 100
vids = {v["id"] for v in d["villages"]}
for c in d.get("candidatePlots", []):
    assert c["villageId"] in vids, f"Invalid villageId: {c}"
print("Canonical JSON invariants OK:", d["metadata"]["version"])
'

# 2. Full TypeScript, ESLint, and Next.js production build
npx tsc --noEmit && npm run lint && npm run build
```

- **Zero errors and zero warnings required.**
- **Clean up scratch scripts:** Remove temporary scripts from `/tmp/` or keep scratch artifacts outside the git tree (never commit scratch files to the repo).
- **Deploy:** Commit with a clear conventional commit message (`feat:`, `fix:`, `docs:`) and `git push origin main`. Vercel project `udaipur_farm_house` automatically builds and deploys from `origin/main`.

---

## 5. Known Pitfalls to Avoid
1. **Carto Tile Block:** Carto basemaps enforce API keys on Vercel deployments (`carto.com/basemaps/apikey`). Always keep Esri World Topo / OSM / Esri Satellite.
2. **Vercel Serverless Markdown Missing:** `src/lib/reportLoader.ts` reads `docs/UDAIPUR_FARMHOUSE_REPORT.md` from disk at runtime; keep `outputFileTracingIncludes` in `next.config.ts` covering `/`, `/report`, and `/api/report`.
3. **Mewar Bigha Trap:** Never mix Kachcha Bigha (`17,424 sq ft`), local Vallabhnagar/Eklingji convention (`23,256 sq ft`), and Pucca Bigha (`27,225 sq ft`) without explicit labels — always normalize to sq ft and official Apna Khata hectares.
4. **Aravalli Ridge Routing Trap:** Never estimate school/city drive times for SW SH-50 hill villages (Popalti, Alsigarh, Pai) via raw straight-line distance across mountain ridges; always route via the Sisarma/Nai gateway (`24.5585, 73.6435`).
5. **Strict Anti-Hallucination:** Never fabricate Khasra numbers, seller contacts, RERA numbers, or unverified property listings.

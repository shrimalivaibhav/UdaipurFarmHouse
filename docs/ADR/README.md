# Architecture & Domain Decision Records (ADRs)

This directory captures durable architectural, scoring-model, GIS, legal/domain, and data-integrity decisions for **Udaipur Farmhouse Intelligence** so future conversations never lose rationale or accidentally reverse hard-won fixes.

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](0001-single-canonical-json-zero-drift.md) | Single Canonical JSON & Zero-Drift Report Sync | Accepted | 2026-12-06 |
| [0002](0002-eight-dimension-scoring-and-buyer-config.md) | 8-Dimension Weighted Scoring, Non-Monetary Mode & Global `BuyerConfigBar` | Accepted | 2026-12-06 |
| [0003](0003-free-zero-key-gis-basemaps.md) | Zero-API-Key GIS Basemaps (Esri Topo / OSM / Satellite) Replacing Carto | Accepted | 2026-12-06 |
| [0004](0004-geographic-exclusions-and-statutory-guardrails.md) | Hard-Veto Exclusion Zones, Statutory Guardrails & Deferred Cowshed Baseline | Accepted | 2026-12-06 |
| [0005](0005-live-candidate-plots-and-honesty-policy.md) | Live Candidate Plot Shortlisting & Zero-Hallucination Verification Policy | Accepted | 2026-12-06 |

## Adding a New ADR
When making a significant architectural, scoring, vendor/API, or domain-rule change:
1. Create `docs/ADR/000N-<short-kebab-slug>.md` using **Context → Decision → Consequences**.
2. Add a row to the Index table above.
3. Reference it from `docs/ARCHITECTURE.md` or `GEMINI.md` if it adds a new invariant.

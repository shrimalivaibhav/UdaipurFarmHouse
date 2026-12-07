# ADR-0005: Live Candidate Plot Shortlisting & Zero-Hallucination Verification Policy

- **Status:** Accepted
- **Date:** 2026-12-06

## Context
To make the dashboard directly actionable for field visits, the user requested real candidate farmhouse plots inside our shortlisted clean corridors. However, rural Indian real-estate portals frequently omit Khasra numbers, mix Kachcha (`17,424 sq ft`) vs local (`23,256 sq ft`) vs Pucca (`27,225 sq ft`) Bigha, or understate UDA / Section 42 / road-width issues — and LLMs must never fabricate listing details to fill gaps.

## Decision
1. **Strict Zero-Hallucination Rule:** Every entry in `candidatePlots` (`data/udaipur-farmhouse-data.json`, Tab 4 `CandidatePlotsTab.tsx`, and Report Section 4.6) MUST come from a real, verified public portal listing (DhanBhumi, 99acres, RealEstateIndia, ZF Property, Housing.com, MagicBricks) with its exact live URL. **Never invent Khasra numbers, seller phone numbers, asking prices, or GPS pins for individual plots.**
2. **Mandatory Per-Plot Audit:** Every candidate plot links to its parent clean `villageId` (inheriting its 8-Factor Score, Water, Resale, and School ratings), compares implied ₹/sq ft against the village mid-rate benchmark, dynamically tags budget/area fit against `BuyerConfigBar`, and lists explicit **`auditChecks`** (Nathdwara urban limit, UDA TP letter, Sec 42 chain, RWY 26 evening noise, Apna Khata hectare area).
3. **6-Question First-Call Broker Audit Script:** Rendered directly inside `CandidatePlotsTab.tsx` and Report Section 4.6 so buyers request the exact Khasra number on WhatsApp and verify *Apna Khata* + *BhuNaksha* before driving out.

## Consequences
- Portal listings naturally age or sell over time; future conversations refreshing `candidatePlots` must verify live URLs via search/browse, replace stale listings cleanly, bump `metadata.version`, and re-sync Report Section 4.6.

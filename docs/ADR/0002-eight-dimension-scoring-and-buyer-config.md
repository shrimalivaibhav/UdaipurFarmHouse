# ADR-0002: 8-Dimension Weighted Scoring, Non-Monetary Mode & Global `BuyerConfigBar`

- **Status:** Accepted
- **Date:** 2026-12-06

## Context
The initial `v1.0.0` model used 6 fixed dimensions geared around a fixed ₹1.50 Cr / 30,000 sq ft budget. Subsequent user requirements introduced four critical real-world needs:
1. Evaluating the best land purely on **non-monetary fundamentals** (`Budget Weight = 0%`).
2. Treating budget, plot size, Airbnb usage, and cowshed count as **live top-bar configuration parameters** that dynamically recalculate the whole dashboard.
3. Explicitly scoring **Resalability & Future Ease-of-Resale** (exit liquidity).
4. Explicitly scoring **Udaipur School Availability & Nearness** for full-time family relocation (Years 2–5).

## Decision
1. **8-Dimension Canonical Model (summing to 100%):**
   - `waterSecurity`: **24%** (60% May–June stress + 40% 12-month reliability)
   - `legalClarity`: **19%** (GP vs UDA 70-village, Sec 42, ESZ/Forest/ASI/AAI)
   - `budgetValue`: **15%** (dynamic fit to configured land budget & UDA 26,910 sq ft min)
   - `resaleLiquidity`: **11%** (`35% Buyer Pool + 25% Highway Visibility + 25% Title Transferability + 15% Ticket Flexibility`)
   - `schoolAccess`: **9%** (`45% Nearest Top CBSE Proximity + 35% Count of Verified Schools ≤40 min + 20% School-Bus Corridor Feasibility`)
   - `livabilityConnectivity`: **8%**
   - `airbnbScenicAppeal`: **8%**
   - `soilFarmingSuitability`: **6%**
2. **Corridor-Routed School Distances:** Benchmarked against **14 verified Udaipur CBSE schools** across all cardinal hubs. Crucially, SW hill villages (`Popalti`, `Alsigarh`, `Pai`) are routed through the **Sisarma / Nai gateway** (`24.5585, 73.6435`) rather than straight-line ridge cross-cuts so commute times remain geographically honest.
3. **Global `BuyerConfigBar`:** Mounted persistently in `DashboardShell.tsx` and propagated to `OverviewTab`, `CorridorMapTab`, `ScoringMatrixTab`, `CandidatePlotsTab`, `FinancialsTab`, and `LayoutWaterTab`.
4. **Dedicated Sub-Matrices & Presets:** `ScoringMatrixTab` provides a 3-way view switcher (**Combined 8-Factor** | **Resalability Matrix** | **Schools Matrix**) and 6 presets (including *Money-No-Object*, *Resale & Exit Focus*, and *Family & Top Schools*).

## Consequences
- Users can seamlessly toggle between ₹1.50 Cr budget-constrained picks and pure non-monetary quality picks, and inspect standalone Resalability and Udaipur School Nearness rankings without leaving the dashboard.
- Any future scoring dimension must update `ScoringCriterionKey`, `DEFAULT_WEIGHTS`, `NON_MONETARY_WEIGHTS`, `getEffectiveWeightsForConfig`, `SCORING_PRESETS`, CSV exports, and Report Sections 1.2–1.4 & 4.

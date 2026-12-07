# ADR-0004: Hard-Veto Exclusion Zones, Statutory Guardrails & Deferred Cowshed Baseline

- **Status:** Accepted
- **Date:** 2026-12-06

## Context
Udaipur's peri-urban land market carries severe legal, environmental, and hydrogeological traps that brokers routinely conceal — and several of these traps cannot be solved even with an unlimited budget.

## Decision
Lock the following non-negotiable domain guardrails across the dataset, map overlays, and report:

1. **7 Red / Caution GeoJSON Exclusion Polygons & 13 Vetoed Pockets:**
   - **Sajjangarh Wildlife Sanctuary ESZ** (exact 20-vertex polygon; Sept 2026 Rajasthan HC demolition orders even on pre-2017 pattas).
   - **Fateh Sagar / Pichola / Badi / Madar Lake Green Zone-1** (July 2026 *Vikas Modi* HC ruling).
   - **Industrial / Mining / Toxic Groundwater Plumes:** Debari–Bichhri zinc/acid plume, Madri–Kaladwas RIICO, Ayad–Udaisagar outflow, **Sakroda** (hard-vetoed in Critique Gate 1), Umarda–Jhamarkotra fluorosis belt, and Tidi/Zawar heavy-metal belt.
   - **Urban-Fringe / Airport / Speculative Exclusions:** Airport/Dabok/Dhooni Mata corridor (RWY 08/26 jet noise + urban pricing + industrial spillover) and Amberi (10 km urban-fringe ₹800–1,800/sf + OE Bargaon + UDA urban rules).
2. **Statutory Guardrails:**
   - **Section 42 Rajasthan Tenancy Act:** Strictly exclude SC/ST khatedari transfers to General/OBC buyers (void *ab initio*).
   - **Rajasthan Conversion Rules 2026:** Rural GP residential conversion capped at `1,000 sq m` (`10,764 sq ft`) with `3.0 m` setbacks; UDA single-farmhouse threshold at `2,500 sq m` (`26,910 sq ft`).
   - **Cyberzon Flat LTCG Caution:** Prominently flag **Section 54 / Income-tax Act, 2025 Section 82** (raw land alone = ₹0 exemption; habitable residential house must complete within 3 years + CGAS deposit before ITR due date).
   - **Special Village Micro-Conditions:** Karanpur & Bhatewar require on-site RWY 26 evening jet-noise tests (`6.59 km @ 53.7° ENE` / `11.74 km E`); Majawad requires a Forest Dept Non-Forest NOC (1945/46 Mewar Forest HC litigation); Nagda `78/82` water applies only within `~1.5 km` of Bagela Lake seepage lens and >300 m outside ASI Sas-Bahu buffer.
3. **Engineering & Phasing Defaults:**
   - **Deferred Years 3–5 Cowshed (`0 Cows` default):** Phase 0 baseline setup = `₹41.13L` (`-₹2.37L` vs immediate shed), while reserving the E/SE downwind cowshed pad, SE service gate, and Year-1 bamboo/neem windbreak on Day 1.
   - **Prismoidal HDPE *Talai*:** Exact geometry `13 × 11 × 3.5 m` (`263,667 L` gross / `184,567 L` net usable after evaporation) sized for May–June peak `10.77 mm/day` evaporation.

## Consequences
- Even in **Money-No-Object (`Budget = 0%`)** mode, hard-vetoed zones remain strictly excluded (only budget-constrained pockets like *Chirwa Outer Valley* are noted as unlocked with caveats).
- Future edits must never weaken or hide these statutory warnings.

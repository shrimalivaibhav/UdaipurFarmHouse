# Critique Gate 1 — Adversarial Research Audit (Udaipur Farmhouse Land Selection)

**Auditor:** `research-critic` (Wave 2 — Critique Gate 1)  
**Audit Date:** 2026-12-06  
**Scope Audited:** All 8 Wave 1 deliverables in `/home/antigravity/Projects/UdaipurFarmHouse/research/` (`zoning-legal.{md,json}`, `water-terrain.{md,json}`, `market-airbnb.{md,json}`, `setup-costing.{md,json}`)  
**Verification Method:** Programmatic Python audit (haversine, point-in-polygon, spherical bearing, prismoidal geometry, unit-rate normalization, BOQ/OPEX/revenue arithmetic, 2D SVG layout geometry) + independent live web verification of all 2025–2026 statutory notifications, High Court rulings, CGWB 2025 data, and AirROI benchmarks.

---

## TOP-LINE VERDICT: `PASS` *(Cleared on Loop 2 Re-Verification — Loop 1 was `REVISE`)*

**CLEARED FOR SCHEMA LOCK (`data/udaipur-farmhouse-data.json`).**  
All **6 Blocking Issues (`BLOCK-01` through `BLOCK-06`)** identified in Loop 1 plus the buyer's **Years 3–5 Deferred Cowshed (`0-cow` Years 1–3)** preference update have been patched across all 8 Wave 1 files and **independently re-verified by Python with 0 failures** (see **Section 7: Loop 2 Re-Verification & Final Sign-Off** below).

*Historical Loop 1 Audit Summary (prior to Wave 1 patches):* Wave 1 research quality passed all primary statutory anti-hallucination checks, but Loop 1 returned `REVISE` due to 6 verified cross-file/math discrepancies — all now resolved.

---

## 1. Executive Audit Scorecard Across the 5 Mandatory Pillars

| # | Audit Pillar | Status | Key Programmatic / Web Findings |
|---|---|---|---|
| **1** | **Legal / ESZ / Road / Conversion Veto Check** | **FAIL (Revise)** | `zoning-legal` is accurate on 2026 Rural/Urban Rules, Model Building Regulations 2025 (3.0 m setbacks), Homestay 2026, & Sec 54/82; **BUT** `setup-costing` still cites repealed 2007 Rules & 9.0 m setbacks, omits Sec 82, and `zoning-legal` misses dedicated entries for `Karanpur` & `Nagda` (which IS in UDA's 70-village Badgaon expansion + ASI Sas-Bahu 300 m buffer!) while still rating vetoed `Sakroda` `"Favorable"`. |
| **2** | **Pollution & May–June Water Reality Check** | **FAIL (Revise)** | All 7 hard contamination vetoes (Debari/Bichhri/Maton/Gudli, Madri/Kaladwas, Ayad→Udaisagar + `Sakroda`, Umarda/Jhamarkotra fluorosis, Zawar/`Tidi`) verified & vindicated; OE blocks (`Bargaon`, `Mavli`) honestly penalized. **BUT** *talai* `12m × 10m × 3.5m (1:1)` prismoidal volume is **207,667 L**, NOT `265,000 L` (**+27.6% error**); `Karanpur` sits **6.59 km at 53.7° ENE** of Dabok ARP (**18.3° off RWY 26 centerline**, NOT perpendicular); ESZ distances use centroid instead of polygon edge (`Ghasiyar` = **4.62 km**, `Popalti` = **5.75 km**). |
| **3** | **Coordinate, Distance (15–30 km) & Candidate Alignment** | **FAIL (Revise)** | All 18 `water-terrain` haversine distances match Surajpole (`24.5854, 73.7125`) within 0.01 km, and 0 of 18 fall inside any exclusion polygon. **BUT** cross-file candidate lists are misaligned: `Karanpur` (#1 water) & `Nagda` (#3 water) are absent from `zoning-legal` & `market-airbnb`; `Sakroda`, `Umarda`, `Tidi`, `Dabok`, `Lakhawali`, `Kavita`, `Paduna`, `Kathar` remain in `zoning-legal`/`market-airbnb`; 3 outer-rim flat villages (`Kurabad` 30.29/34 km, `Bhatewar` 30.18/33 km, `Palana Khurd` 28.89/32 km) breach 30 km road. |
| **4** | **Unit Conversion & ₹1.50 Cr Budget Math Audit** | **FAIL (Revise)** | `market-airbnb.json`: **0 errors** across all 24 pockets (KB `17,424`, PB `27,225`, Acre `43,560`) and all 6 Airbnb seasonal P&Ls (`365` days exact). `setup-costing.json`: all 3 BOQ totals (`₹34.80L`, `₹43.50L`, `₹49.80L`), Phase 1–2 totals (`₹67L`/`₹95L`/`₹132L`), and stamp duty (`7.65%`/`8.98%`) sum **100% accurately**. **BUT** `master_site_layout_30k_sqft` 2D grid rectangles distort areas by **-60% to +80%** (cowshed renders bigger than organic farm!), `hybrid_stone_front_precast_sides.blended_rate_default` (`643`) silently embeds barbed wire (`566` wall-only), and OPEX collides on `₹58,000/mo` across files (no 8-cow whole-farm OPEX in `market-airbnb`). |
| **5** | **Anti-Hallucination & Statutory Verification** | **PASS (Verified)** | **Zero hallucinations detected.** Independent live web verification confirmed: (a) Rural Rules 2026 (29 Sept / eff. 2 Nov 2026, 1,000 sq m cap, 4× penalty), (b) Urban Rules 2026 `F.17(2) UDH/Rules/2026` (notified 10 Nov / Gazette 12 Nov 2026), (c) Stamp Duty `F. 4(2)FD/Tax/2026-132` (11 Feb 2026, 13% Sec 3-A), (d) Homestay Scheme 2026 (Feb 2026, 8 rooms/24 beds), (e) Oct 2026 UDA 6-village removal, (f) Model Building Regulations 2025 (12 May 2025, 3.0 m farmhouse setback), (g) *Vikas Modi* (17 July 2026), *Sulochana Kataria* (`2026:RJ-JD:42825`, 1 Sept 2026), *LRs of Kanhiya Lal* (11 Oct 2022), (h) Income-tax Act 2025 Sec 82, (i) NHAI tender `NHAI/E-148279`, (j) AirROI Udaipur (Nov 2026: 908 listings, ₹3,74,773 avg rev, ₹8,029 ADR, +64% supply/-9% rev). Zero invented Khasra numbers in any file. |

---

## 2. Blocking Issues (MUST Fix Before Locking `data/udaipur-farmhouse-data.json`)

### BLOCK-01 — Cross-File Candidate Roster Misalignment & Unvetoed `Sakroda`
* **Affected Files:** `zoning-legal.json`, `zoning-legal.md`, `market-airbnb.json`, `market-airbnb.md`
* **Findings:**
  1. **Two top-3 water-ranked villages have NO pricing or dedicated legal rows:**
     * **`Karanpur (Vallabhnagar Dam Belt)`** (`water-terrain` #1 overall, `79/83`, `fertile-flat`) is completely absent from `zoning-legal.json` and `market-airbnb.json`. Independent verification confirms `Karanpur` is an active elected **Gram Panchayat** (Vallabhnagar Tehsil, Pincode 313601, Oct 2026 Sarpanch election — outside UDA) with live 2026 RealEstateIndia/Lavanya Developers listings (e.g., 3 Bigha General Agri = ₹90L; 5.75 Bigha = ₹1.10 Cr; 25,000 sq ft farmhouse plots).
     * **`Nagda (Bagela Lake Valley)`** (`water-terrain` #3 overall, `78/82`, `hill-valley`) has no dedicated row in `zoning-legal.json` or `market-airbnb.json`. Critically, `zoning-legal.json` line 53 itself lists **`Nagda` inside the UDA 70-village Badgaon expansion** (unfinalized Master Plan sheet — requires written UDA TP letter!). Moreover, `Nagda` carries **ASI Protected Monument (Sas-Bahu / Sahastra Bahu Temple) 100 m Prohibited + 200 m Regulated (300 m total AMASR Act)** constraints, **Bagela Lake HFL**, and **Eklingji Reserve Forest** adjacency, plus distinct lake-valley land pricing (verified *ListItNow* Nov 2026: ₹48L–₹75L/Bigha lakefront vs ₹25L–₹42L/Bigha interior Kailashpuri).
  2. **Vetoed `Sakroda` is still rated `"Favorable"` / `"Clean"`:** `water-terrain.json` hard-vetoed `Sakroda` (`24.57135, 73.85510`, SL `14.50 km`) because it lies **3.5 km directly east/downstream of hyper-eutrophic Udaisagar Lake (Berach outflow)** and **3.25 km SE of Bichhri** (confirmed via VillageInfo.in & Oct 2026 RealEstateIndia listing: *"plot in sakroda 4.5 km from zinc smelter"*). Yet `zoning-legal.json` (line 464) still rates `Sakroda` `"Favorable"`, and `market-airbnb.json` (line 971) still calls it a `"Clean east-southeast pocket"` and lists it in `fertile_flat_agri.pockets` (line 1271).
  3. **Compound entries & vetoed pockets clutter downstream joins:** `market-airbnb.json` merges clean `Majawad` with distance-excluded `Kathar` (`"Kathar / Majawad"`), merges excluded `Lakhawali / Kavita`, and retains `Umarda (Outer)`, `Tidi`, `Paduna`, `Dabok`, `Chirwa`, and `Keora/Kewda`.
* **Required Fix:** Lock the **18-village reconciled roster** in Section 5 below. `zoning-legal` and `market-airbnb` must: (a) add dedicated entries for `Karanpur` and `Nagda (Bagela Lake Valley)`, (b) split `Majawad` from `Kathar`, and (c) formally tag `Sakroda` (plus `Umarda`, `Tidi`, `Dabok/Gudli`, `Lakhawali`, `Kavita`, `Paduna`, `Kathar`, `Chirwa`, `Kewda`) as `HARD_VETO` / `EXCLUDED` (and remove `Sakroda` & `Chirwa Outer` from `integrated_homestay_revenue_model.*.pockets`).

### BLOCK-02 — Statutory Contradiction in `setup-costing` (Repealed 2007 Rules, Wrong 9 m Setbacks, Missing Sec 82 & 1,000 sq m Cap)
* **Affected Files:** `setup-costing.json`, `setup-costing.md`
* **Findings:**
  1. `setup-costing.json` (lines 24, 161, 473) and `setup-costing.md` still cite the **repealed** *"Rajasthan Land Revenue (Conversion of Agricultural Land for Non-Agricultural Purposes in Rural Areas) Rules, 2007 (Rule 7)"*. Live verification confirms the **2026 Rural Rules** (notified 29 Sept 2026, effective **2 Nov 2026**) repealed the 2007 Rules, slashed the single residential unit cap from 4,000 sq m to **1,000 sq m (~10,764 sq ft)**, set a ₹2,000 fee + 5% DLC premium, imposed a **4× unauthorized-use penalty**, and abolished Rule 6B RE intimation.
  2. `setup-costing.json` (lines 327, 474) states **`9.0 m` setbacks** under Model Building Regulations 2025. Verified live text of **Model Rajasthan (Urban Area) Building Regulations, 2025, Regulation 4.2 Table-1 Serial No. 2 (Farm House)** prescribes **`3.0 m` side/rear setbacks** (`9.0 m` applies to Serial No. 4 Resort/Resort Housing or old 2020 Jaipur bylaws).
  3. `setup-costing.json` (lines 58, 441, 448) cites only *"Section 54/54F"* and omits **Section 82 of the Income-tax Act, 2025** (effective 1 Apr 2026, replacing Sec 54 for sales on/after 1 Apr 2026; verified on `incometaxindia.gov.in`).
  4. `setup-costing.json` does not reconcile its 30,000 sq ft layout against the **1,000 sq m (10,764 sq ft) Rural Rules 2026 residential conversion cap** for Gram Panchayat villages (12 of our 18 villages!). Good news: `Main House + Airbnb (2,600 sq ft) + Pool & Deck (900 sq ft) + Caretaker/Utility/Solar Roof (900 sq ft) = 4,400 sq ft`, which fits comfortably inside the **10,764 sq ft** converted residential block (with ~6,364 sq ft left for patio/parking/buffer), while keeping the organic farm, orchard, cowshed, and *talai* on the unconverted agricultural balance.
* **Required Fix (`setup-costing`):** Update `setup-costing.json` & `setup-costing.md` to cite Rural Rules 2026 (1,000 sq m cap, 5% DLC + ₹2,000 fee, rooftop solar inside converted block), Model Building Regulations 2025 (`3.0 m` side/rear setbacks for Farm Houses), and Income-tax Act 2025 Section 82 alongside legacy Section 54.

### BLOCK-03 — Engineering Volume Math Error in `water-terrain` (*Talai* Overstated by +27.6%)
* **Affected Files:** `water-terrain.json` (lines 1133–1140), `water-terrain.md`
* **Findings:**
  * `water-terrain` claims a **`12 m × 10 m` top, `3.5 m` deep, `1:1` side-slope HDPE *talai*** (footprint `1,300 sq ft`) holds **`265,000 L` gross** and **`185,000 L` net usable** (40 days standalone backup @ 4,600 L/day).
  * **Exact Prismoidal Check (Python):**
    * Top area $A_1 = 12 \times 10 = 120.0\text{ m}^2$ (`1,292 sq ft`)
    * Bottom dimensions at `1:1` slope & `3.5 m` depth: $(12 - 7) \times (10 - 7) = 5 \times 3 \Rightarrow A_2 = 15.0\text{ m}^2$
    * Mid-depth area $A_m = 8.5 \times 6.5 = 55.25\text{ m}^2$
    * Exact volume $V = \frac{3.5}{6}(120 + 15 + 4 \times 55.25) = \mathbf{207.67\text{ m}^3 = 207,667\text{ L}}$ — **57,333 L (+27.6%) overstated!**
    * After 30% Oct–May evaporation loss, net usable storage is only **`145,367 L`** (**31.6 days** @ 4,600 L/day, NOT 40 days).
* **Required Fix (`water-terrain`):** Reconcile dimensions and volume cleanly using one of two mathematically verified specs (and align footprint with `setup-costing`):
  * **Recommended Option A (HDPE 1:1 earth slopes):** Resize top to **`13.0 m × 11.0 m` × `3.5 m` deep (`1:1` slopes)** → Top `143 m²` (`1,539 sq ft`), Bottom `6 m × 4 m` (`24 m²`), exact volume = **`263,667 L` gross → `184,567 L` net usable = `40.1 days`** @ 4,600 L/day!
  * **Option B (Keep 12 m × 10 m footprint):** Either report exact `1:1` volume (`208,000 L` gross / `145,000 L` net = `31.6 days`), OR specify stone-pitched **`0.5:1`** side slopes (`299,542 L` gross / `209,679 L` net = `45.6 days`).
  * Also fix two small discrepancies in `water-terrain.json`: (1) `kaya` narrative line 1822 says `"68 12-month"` while the JSON field (`twelve_month_water_reliability_score`) is `67` (exact formula `round(0.60*61 + 0.25*76 + 0.15*78) = round(67.3) = 67`); (2) sync Dabok Airport ARP to eAIP VAUD exact coordinates `24.6183, 73.8928` (currently `24.6174, 73.8942`).

### BLOCK-04 — Airport Runway Bearing Error on `Karanpur` & Centroid-vs-Edge ESZ Distance Reporting
* **Affected Files:** `water-terrain.json` (lines 920, 1180, `exclusion_clearance_audit`), `water-terrain.md`
* **Findings:**
  1. **`Karanpur` is NOT perpendicular to Dabok Runway 08/26:** `water-terrain.json` (lines 920 & 1180) claims `Karanpur` (`24.65337, 73.94537`) sits *"perpendicular/clear of the E-W axis"* of Maharana Pratap Airport (VAUD, ARP `24.6183, 73.8928`, RWY 08/26 magnetic orientation `072°/252°`). Exact spherical trigonometry proves:
     * **`Karanpur`**: distance = **`6.59 km`**, true bearing = **`53.7°` (ENE)** — only **`18.3°` north of the `072°` RWY 26 approach / RWY 08 departure axis** and ~5.4 km from the RWY 26 threshold!
     * Compare with `Bhatewar`: distance = **`11.74 km`**, bearing = **`90.5°` (E)** — **`18.5°` south of `072°`**, nearly twice as far away, yet flagged for approach noise.
     * Compare with genuinely perpendicular villages: `Khemli` (`7.87 km`, `325.7°` NNW), `Ghasa` (`17.81 km`, `337.4°` NNW), `Kurabad` (`19.98 km`, `155.2°` SSE).
     * **Action:** `Karanpur` remains clean on water/pollution, but MUST carry an explicit **Moderate–High AAI CCZM / RWY 26 approach-noise verification flag** (mandatory on-site evening flight-noise check + NOCAS check).
  2. **Sajjangarh ESZ clearances measured to centroid instead of MoEFCC polygon boundary:** `water-terrain.json` reports `distance_to_sajjangarh_esz_km` to the ESZ centroid (`24.605, 73.645`), overstating clearance for western/NW villages:
     * **`Ghasiyar`**: `12.69 km` to centroid, but **`4.62 km`** to nearest ESZ vertex `E01` (`24.6726, 73.6364`) and **`3.30 km`** to Bada Madar catchment polygon! (Note: `zoning-legal.json` line 223 says *"Verify >5 km outside ESZ"* — `Ghasiyar` village center is `4.62 km` north of `E01`, safely outside ESZ, just state exact edge distance!)
     * **`Popalti`**: `9.03 km` to centroid, but **`5.75 km`** to nearest ESZ vertex `E12` (`24.5747, 73.6180`) (`4.61 km` to secondary catchment).
     * **`Iswal`**: `14.85 km` to centroid, **`6.86 km`** to nearest ESZ vertex `E01`.
* **Required Fix (`water-terrain`):** Correct `Karanpur`'s airport-axis description to flag `53.7° ENE / 6.59 km` RWY 26 proximity, and add `nearest_sajjangarh_esz_edge_km` (vertex/edge clearance) to `exclusion_clearance_audit` so maps and tables don't overstate buffers.

### BLOCK-05 — 2D Master Site Layout Grid Distortion & Hybrid Wall Rate Double-Count Risk in `setup-costing.json`
* **Affected Files:** `setup-costing.json` (lines 82–87, 338–438)
* **Findings:**
  1. **Severe 2D Coordinate Distortion (`1 grid sq unit = 3.0 sq ft`):** `setup-costing.json` passes `0–100` normalized `(x, y, w, h)` boxes to `dashboard-dev` for interactive SVG rendering. Programmatic check reveals massive scale errors:

| Zone ID | Claimed `area_sqft` (%) | Grid Box `(x,y,w,h)` | Rendered `w×h×3` sq ft | Distortion |
|---|---:|---|---:|---:|
| `organic_farm_orchard` | 10,800 (36.0%) | `(10, 4, 56, 26)` | **4,368** | **-59.6%** |
| `cowshed_biogas_yard` | 3,600 (12.0%) | `(74, 28, 26, 72)` | **5,616** | **+56.0%** (renders BIGGER than farm!) |
| `farm_pond_talai` | 1,200 (4.0%) | `(66, 4, 30, 24)` | **2,160** | **+80.0%** |
| `lawn_kitchen_garden` | 4,200 (14.0%) | `(10, 64, 40, 24)` | **2,880** | **-31.4%** |
| `driveway_parking` | 3,400 (11.3%) | `(0, 88, 66, 12)` | **2,376** | **-30.1%** |
| `odor_greenbelt` | 2,400 (8.0%) | `(66, 28, 8, 72)` | **1,728** | **-28.0%** |
| *Total across 9 zones* | **30,000 (100%)** | *6,336 sq ft blank void* | **23,664** | **-21.1% missing** |

  2. **Hybrid Boundary Wall Rate Mismatch:** `dynamic_calculator_unit_rates.boundary_wall_per_rft_inr.hybrid_stone_front_precast_sides` lists `front_stone_rate_per_rft: 1100`, `side_precast_rate_per_rft: 420`, split `22% / 78%` (`150 / 550 rft`). Exact blended rate is **`₹569.60/rft`** (`22/78`) or **`₹565.71/rft`** (`150/550`), NOT `blended_rate_default: 643`. The extra `₹77/rft` (`₹0.54L`) was silently folded in from barbed wire/plinth (`Balanced BOQ item 04: ₹3.96L wall + ₹0.54L wire + ₹1.65L gates = ₹6.15L`), creating a double-count trap in the interactive calculator. (Minor companion fixes: align `full_udaipur_stone_masonry` default `₹1,050/rft` vs Premium BOQ `₹1,000/rft`, and minor ₹5k–15k solar unit-rate vs BOQ line rounding.)
* **Required Fix (`setup-costing`):** Re-compute exact non-overlapping `0–100` `(x, y, w, h)` rectangles summing to `30,000 sq ft` (each within ±5% of `area_sqft`, with `farm_pond_talai` updated to match `water-terrain`'s corrected `~1,550 sq ft` footprint if Option A is chosen, and `converted_residential_envelope_sqft` ≤ `10,764 sq ft` explicitly tagged), and fix `blended_rate_default` to `566` with barbed wire (`₹75–80/rft`) explicitly parameterized.

### BLOCK-06 — Cross-File OPEX Scope Collision (`₹58,000/mo`) & Missing 8-Cow Whole-Farm Tier
* **Affected Files:** `market-airbnb.json`, `market-airbnb.md`, `setup-costing.json`, `setup-costing.md`
* **Findings:**
  * Both `water-terrain` and `setup-costing` standardize on **8 cows** as the **Balanced Baseline** (`600 L/day` water, `120 kg/day` dung).
  * `setup-costing.json` (lines 289–306) models **Cowshed + Caretaker Sub-OPEX ONLY**: 5 cows = `₹43,500/mo`, **8 cows = `₹58,000/mo`**, 10 cows = `₹70,500/mo`.
  * `market-airbnb.json` (lines 1408–1427) models **Whole-Farmhouse OPEX** (adding electricity, AirFiber, garden/pool, maintenance): **5 cows = `₹58,000/mo`** (cowshed sub-items = `₹42,000`), 10 cows = `₹96,000/mo` (cowshed sub-items = `₹72,000`) — and **omits the 8-cow tier entirely!**
  * Because both files feature the headline **`₹58,000/mo`** for completely different herd sizes and scopes, downstream tables/charts will conflate them.
* **Required Fix:**
  * **`market-airbnb`:** Add the **Balanced 8-Cow Whole-Farm OPEX** tier (**`₹76,500/mo` / `₹9.18L/yr`** = `₹25,000` caretaker + `₹28,000` fodder + `₹5,000` vet [`₹58,000` cowshed matching `setup-costing`!] + `₹3,000` net electricity + `₹1,500` AirFiber + `₹7,000` garden/pool + `₹7,000` maintenance) and compute Airbnb offsets against it (**Hill-Valley Base `₹36,589/mo` offsets `47.8%` → `₹39,911/mo` OOP**; **Fertile-Flat Base `₹11,099/mo` offsets `14.5%` → `₹65,401/mo` OOP**).
  * **`setup-costing`:** Explicitly title `monthly_opex_inr` as `"Cowshed & Caretaker Sub-OPEX (add ₹16k–₹24k/mo for house utilities, AirFiber, pool/garden & general maintenance per market-airbnb)"`.

---

## 3. Non-Blocking Caveats (Document Clearly in Final Report & Dashboard)

1. **15–30 km Radius Definition & Outer-Rim Disclosure:** Define the `15–30 km` target explicitly as **driving road distance from Surajpole (`24.5854, 73.7125`)** while reporting both straight-line and road km transparently:
   * *Inner 15–18 km Road Belt (SL slightly <15 km, outside municipal core):* `Popalti` (`13.48 km` SL / `17.0 km` road), `Kaya` (`14.96 km` SL / `17.5 km` road).
   * *Outer 30 km Rim (village centers 32–34 km road; western/near-side GP farmland parcels ~28–30 km road):* `Palana Khurd` (`28.89 km` SL / `32.0 km` road), `Bhatewar` (`30.18 km` SL / `33.0 km` road), `Kurabad` (`30.29 km` SL / `34.0 km` road), and note `Karanpur` (`24.72 km` SL / `28–34 km` road depending on Dabok–Vallabhnagar link vs NH-27).
2. **Over-Exploited Block Water Guardrail (`Bargaon` & `Mavli`):** `water-terrain` penalized OE blocks honestly across `Iswal` (66/73), `Loshing` (64/70), `Kailashpuri` (63/69), `Ghasiyar` (62/69), `Ghasa` (58/68), `Khemli` (56/66), and `Palana Khurd` (52/63). **Special Audit Caveat on `Nagda (Bagela Lake Valley)` (`78/82`):** Its high score despite Over-Exploited `Bargaon` (`10/25` block pts) is defensible **ONLY for flat valley parcels within ~1.0–1.5 km of Bagela Lake** (outside HFL & 300 m ASI buffer); upland Nagda parcels drop to `~60/68`. Highlight this micro-siting condition prominently.
3. **2026 Rural Rules Schedule-2 Renewable-Energy Premium Ambiguity:** Live legal reporting (JSA Prism Oct 2026 vs. REAR Nov 15, 2026) reflects an unconfirmed ambiguity on whether commercial RE projects face `0.5%`, `5%`, or `exempt` premium under Schedule-2. Irrelevant to our buyer's 3–5 kW **rooftop** domestic solar on the converted residential unit, but add *"verify Schedule-2 Gazette text"* on any mention of commercial RE premiums.
4. **Urban Rules 2026 Dates & Nathdwara Boundary Check:** Notification `F.17(2) UDH/Rules/2026` is dated **10 Nov 2026** and published in the Gazette **12 Nov 2026**. For `Delwara` (Rajsamand Gram Panchayat), explicitly confirm the Khasra sits outside Nathdwara Urban Area limits (which require prior State Government approval under the 2026 Urban Rules).
5. **Majawad 1945/46 Forest Hazard (`LRs of Kanhiya Lal v. BOR`, Raj HC, 11 Oct 2022, `SAW/585/2007`):** Verified on CaseMine — erstwhile Jagirdar sales of 1945/46 Mewar State forest-notified Khasras in Gogunda/Majawad are **void ab initio**. Retain `Majawad` in the 18-village roster ONLY with a prominent red warning badge: **"Mandatory Forest Dept Non-Forest NOC before token"** and a penalized legal score.
6. **Airbnb Base Case = Top-Quartile Execution:** Live AirROI data (Nov 5, 2026: `908` listings, `+64%` YoY supply, `-9%` avg rev, `₹3,74,773` market avg gross, `₹8,14,800` top-25% gross, `24%` avg occ, `₹4,935` median ADR, `₹8,029` mean ADR; converted at `₹93.8/USD`) confirms `market-airbnb`'s Hill-Valley Base (`₹7.39L` gross / `₹4.39L` net, `29.1%` occ, `₹6,951` ADR) requires **top ~25–30% execution** (pool + mountain views + 4.8+ Guest Favorite rating). Emphasize clearly so the buyer does not treat `₹36.6k/mo` as guaranteed passive yield.
7. **Biogas Collection Efficiency Assumption:** In `setup-costing.json`, `8 cows × 15 kg = 120 kg/day dung ÷ 25 kg/m³ = 4.8 m³/day` theoretical vs. `4.2 m³/day` modeled — implies ~87.5% dung recovery (realistic for shed + paddock grazing); state *"assumes ~85–90% dung collection efficiency"* explicitly.
8. **Registration Fee Cap Footnote:** Rajasthan's 1% registration fee is capped at `₹4,00,000` (applies only to properties above `₹4.00 Cr`; does not affect our `₹1.00–1.15 Cr` land purchase).

---

## 4. Complete Vetoed / Downgraded Pockets Log

| Pocket / Belt | Coords (Lat, Lng) | SL / Road km | Action | Primary Grounded Reason (Statutory / Environmental / Distance / Budget) |
|---|---|---:|---|---|
| **Debari – Bichhri – Maton – Gudli** | `24.595, 73.812` | 10.1 / ~13 | **HARD VETO** | HZL Debari Zinc Smelter (MoEFCC EC July 2025), SC 1996 Bichhri H-acid toxic aquifer plume, Maton rock-phosphate mine, Gudli RIICO (237 ha) + Dabok RWY 08 approach. |
| **Madri (MIA) – Kaladwas – Titardi – Baleecha** | `24.558, 73.738` | 4.0 / ~6 | **HARD VETO** | RIICO MIA (534.5 ha) + Kaladwas/Bhamashah IID (410 ha) + Titardi/Baleecha landfills; Pareta (2024, *Nature Sci Rep*) FEFLOW proved eastward TDS (`4,270 mg/L`), NO₃ (`650 mg/L`), F (`4.13 mg/L`) plumes. |
| **Ayad River Downstream & Udaisagar Shore** | `24.566, 73.818` | 10.9 / ~14 | **HARD VETO** | Urban sewage + industrial runoff (`COD 480`, `BOD 162 mg/L`), chronic hyper-eutrophication & Microcystis blooms; UDA MP 2031 Lake Conservation HFL. |
| **Sakroda** *(Previously `"Favorable"` in ZL & `"Clean"` in MA!)* | `24.57135, 73.85510` | 14.5 / ~18 | **HARD VETO** | Verified `3.5 km` directly E/downstream of Udaisagar Berach outflow, **`3.25 km` SE of Bichhri** (VillageInfo), and **`4.5 km` from Debari Zinc Smelter** (Oct 2026 listing). Unfit for organic farm/dairy. |
| **Umarda – Lakkadwas – Jhamarkotra** | `24.50111, 73.77316` | 11.2 / ~15 | **HARD VETO** | Rama Phosphate + 7 fertilizer plants at Umarda; peer-reviewed bovine osteo-fluorosis (`Sheikh & Panchal / Choubisa 2021`); RSMML Jhamarkotra phosphate tailings; UDA MP 2031 Ch. 8 industrial/growth-centre DCRs. |
| **Sajjangarh WLS ESZ (9 Villages) & Lake Catchments (Badi, Pichola, Fateh Sagar, Swaroop Sagar, Bada/Chhota Madar)** | `24.605, 73.645` / `24.673, 73.611` | 6–14 / 8–18 | **HARD VETO** | MoEFCC Gazette `S.O. 435(E)` (14 Feb 2017); UDA MP 2031 Green Zone-1; Raj HC *Vikas Modi* (17 July 2026) & *Sulochana Kataria* (`2026:RJ-JD:42825`, 1 Sept 2026) — active UDA demolition/sealing even on pre-2017 pattas; Madar is 11,768 ha Fateh Sagar feeder catchment. |
| **Dabok (Core) / Airport RWY 08/26 Funnel** | `24.62638, 73.86409` | 16.0 / ~20 | **HARD VETO** | Direct VAUD Runway 08/26 jet noise & MoCA `G.S.R. 751(E)` AAI obstacle funnel + Gudli industrial spillover. |
| **Tidi** | `24.32616, 73.63728` | 29.8 / ~35–36 | **EXCLUDED** | Exceeds 30 km road cap AND inside HZL Zawar Pb-Zn Mine `ML 03/89` (2024 EIA) with captive industrial Tidi Dam (`PLI 10.8–17.8` heavy-metal soil pollution downstream of Zawar tailings, Karki & Verma 2020). |
| **Paduna** | `24.28177, 73.67262` | 34.0 / ~38 | **EXCLUDED** | Exceeds 30 km ceiling (`34.0 km` SL / `~38 km` road) + beyond Paduna NH-48 toll plaza. |
| **Kathar** | *(~35.5 km SL)* | 35.5 / ~40 | **EXCLUDED** | Exceeds 30 km ceiling (`35.5 km` SL / `~40 km` road) + Protected Forest boundary. |
| **Lakhawali & Kavita** | `24.67293, 73.68597` | 10.1–12.2 / 13–15 | **EXCLUDED** | Inside/on inner 15 km UDA MP 2031 fringe (`Lakhawali` 10.1 km SL / ~13 km road) + Lakhawali Talab catchment + speculative unawarded Kaya–Kavita Ring Road ROW acquisition risk + stretched price (`₹460/sq ft` mid). |
| **Chirwa (Outer Valley)** | *(~14–16 km SL)* | ~15 / 16–19 | **EXCLUDED** | Over budget (`₹550/sq ft` mid → only 18.2k–20.9k sq ft, fails 25k–35k sweet spot & UDA 26,910 sq ft single-farmhouse threshold!) + UDA 70-village transitional uncertainty + Purohiton Ka Talab watershed HFL + omitted by `water-terrain`. |
| **Kewda / Keora** | `24.45271, 73.68003` | 15.1 / ~22–24 | **DROPPED** | Omitted by `water-terrain`; borders `Kewda Ki Nal` Reserve Forest, high Sec 42 ST title scarcity, narrow SH-32 ghat commute; redundant given 12 stronger `hill-valley` finalists. |
| **Majawad** *(Retained — Downgraded Legal)* | `24.67007, 73.51956` | 21.66 / 27.0 | **DOWNGRADED (HIGH CAUTION)** | Kept in 18-village roster for strong Gogunda Critical water (`74/78`), **BUT** strictly flagged for 1945/46 Mewar State Forest Khasras (*LRs of Kanhiya Lal*, Raj HC 2022) — mandatory Forest Dept NOC. |
| **Karanpur** *(Retained — Added AAI Flag)* | `24.65337, 73.94537` | 24.72 / ~28–30 | **CAUTION FLAG (AAI NOISE)** | Kept as #1 fertile-flat water village (`79/83`, Gram Panchayat), **BUT** newly flagged for `6.59 km / 53.7° ENE` proximity to Dabok RWY 26 centerline — mandatory on-site jet noise check. |

---

## 5. Recommended Final Reconciled Village Roster (18 Clean Villages)

**Archetype Mix:** **12 `hill-valley` (66.7%)** + **6 `fertile-flat` (33.3%)** = **18 villages** (exact alignment with target ~65–70% `hill-valley` / ~30–35% `fertile-flat` and 100% pass against all 7 hard contamination/ESZ/catchment exclusion polygons).

| # | Canonical ID | Village Name | Archetype | Corridor | Lat, Lng | SL / Road km | CGWB Block (2025) | Water (MJ / 12m) | Authority & Conversion Route | Market Rate Mid (₹/sqft) | Key Audit Flag / Condition |
|---:|---|---|---|---|---|---:|---|---|---|---:|---|
| 1 | `delwara` | **Delwara** | `hill-valley` | North (NH-58) | `24.77456, 73.74905` | 21.4 / 27.0 | Khamnor (Critical 94.5%) | 77 / 80 | **Gram Panchayat** (Rajsamand) — Rural Rules 2026 | ₹380 | Top North all-rounder; verify outside Nathdwara urban limit & Rajsamand DLC |
| 2 | `iswal` | **Iswal** | `hill-valley` | NW (NH-27) | `24.73317, 73.62331` | 18.7 / 22.0 | Bargaon (Over-Exploited) | 66 / 73 | **UDA 70-Village Exp.** — Urban 90-A (2026) | ₹370 | Sweet-spot budget + livability leader; written UDA TP letter + valley floor + lined *talai* mandatory |
| 3 | `barapal` | **Barapal** | `hill-valley` | South (NH-48) | `24.38833, 73.63689` | 23.2 / 25.0 | Girwa_Rural (Critical) | 72 / 76 | **Gram Panchayat** (verify Khasra vs UDA edge) — Rural Rules 2026 | ₹350 | Top NH-48 South pick; clean Critical water + Geetanjali Hosp; strict Sec 42 ST title check |
| 4 | `ghasiyar` | **Ghasiyar** | `hill-valley` | NW (off NH-27) | `24.71401, 73.64082` | 16.0 / 19.0 | Bargaon (Over-Exploited) | 62 / 69 | **UDA 70-Village Exp.** — Urban 90-A (2026) | ₹310 | High budget fit (32k–37k sq ft); `4.62 km` N of Sajjangarh ESZ `E01` (clean); written UDA TP letter + *talai* |
| 5 | `alsigarh` | **Alsigarh** | `hill-valley` | West-SW (SH-50) | `24.47744, 73.57035` | 18.7 / 26.0 | Girwa_Rural (Critical) | 79 / 82 | **Gram Panchayat** (Removed from UDA Oct 2026) — Rural Rules 2026 | ₹420 | Top scenic/water hill-valley; strict Sec 42 ST check, avoid dam HFL/slopes, weaker daily commute |
| 6 | `popalti` | **Popalti (Outer Valley)** | `hill-valley` | SW (Jhadol Rd) | `24.52708, 73.59570` | 13.5 / 17.0 | Girwa_Rural (Critical) | 67 / 72 | **Gram Panchayat** (Removed from UDA Oct 2026) — Rural Rules 2026 | ₹310 | Inner 17 km road belt; `5.75 km` SW of ESZ `E12` (clean); valley-floor only + strict Sec 42 check |
| 7 | `nagda_bagela` | **Nagda (Bagela Lake Valley)** | `hill-valley` | North (NH-58) | `24.72982, 73.69464` | 16.2 / 21.0 | Bargaon (Over-Exploited) | 78* / 82* | **UDA 70-Village Exp.** — Urban 90-A (2026) *(ADD TO ZL)* | **TBD (ADD TO MA)** | *Water score ONLY within ~1.5 km Bagela seepage lens; written UDA TP letter + 300 m ASI Sas-Bahu + Bagela HFL + Eklingji RF checks |
| 8 | `kailashpuri` | **Kailashpuri / Eklingji** | `hill-valley` | North (NH-58) | `24.74597, 73.72226` | 17.9 / 22.0 | Bargaon (Over-Exploited) | 63 / 69 | **UDA 70-Village Exp.** — Urban 90-A (2026) | ₹475 | High-brand Airbnb corridor but tight budget (`21k–24k sq ft` at mid; <26,910 UDA threshold unless negotiating ~₹370–400!) + Eklingji RF/heritage check |
| 9 | `loshing` | **Loshing (Losing)** | `hill-valley` | NW Outer (Badgaon) | `24.79570, 73.62677` | 24.9 / 29.0 | Bargaon (Over-Exploited) | 64 / 70 | **Gram Panchayat** (verify vs 70-village gazette) — Rural Rules 2026 | ₹290 | Peaceful 34k–40k sq ft value valley; verify Protected Forest border & Katan Rasta |
| 10 | `kaya` | **Kaya** | `hill-valley` | South (NH-48) | `24.46401, 73.64868` | 15.0 / 17.5 | Girwa_Rural (Critical) | 61 / 67 | **UDA Fringe / GP border** — Verify Khasra | ₹450 | Fast NH-48 + Geetanjali Hosp; speculative unawarded Ring Road hype; tight budget (`22k–25.5k sq ft`); `7.83 km` S of Baleecha (NABL test) |
| 11 | `majawad` | **Majawad** | `hill-valley` | NW Outer (Gogunda) | `24.67007, 73.51956` | 21.7 / 27.0 | Gogunda (Critical) | 74 / 78 | **Gram Panchayat** (Gogunda) — Rural Rules 2026 | *(Split from Kathar in MA!)* | Strong Critical headwater, **HIGH LEGAL CAUTION:** 1945/46 Mewar Forest Khasra hazard (*Kanhiya Lal* 2022) — Forest Dept NOC mandatory |
| 12 | `pai` | **Pai** | `hill-valley` | SW (Alsigarh belt) | `24.43658, 73.57593` | 21.6 / 28.0 | Girwa_Rural (Critical) | 74 / 77 | **Gram Panchayat** (Barapal) — Rural Rules 2026 | ₹240 | Lush & affordable, **Very High Sec 42 ST title scarcity** + weakest daily school/hospital commute |
| 13 | `karanpur` | **Karanpur (Vallabhnagar Dam Belt)** | `fertile-flat` | East (Vallabhnagar) | `24.65337, 73.94537` | 24.7 / 28–30 | Bhindar (Critical) | 79 / 83 | **Gram Panchayat** (Vallabhnagar) — Rural Rules 2026 *(ADD TO ZL)* | **TBD (ADD TO MA)** | #1 water security for farming/dairy; **NEW AAI FLAG:** `6.59 km / 53.7° ENE` of Dabok ARP (`18.3°` off RWY 26) — mandatory on-site jet noise check |
| 14 | `kurabad` | **Kurabad (Kurawar)** | `fertile-flat` | ESE (Kurabad) | `24.45512, 73.97548` | 30.3 / 34.0* | Kurawar (Critical) | 73 / 78 | **Gram Panchayat** (Kurabad HQ) — Rural Rules 2026 | ₹215 | Clean Critical water + zero airport/Debari impact; *Outer 30 km Rim (target western GP flats ~28–30 km road); verify drains E away from Jhamarkotra |
| 15 | `bhatewar` | **Bhatewar** | `fertile-flat` | East (NH-27) | `24.61725, 74.00893` | 30.2 / 33.0* | Bhindar (Critical) | 71 / 77 | **Gram Panchayat** (Vallabhnagar) — Rural Rules 2026 | ₹250 | 4-lane NH-27 + Critical Bhindar soil; *Outer 30 km Rim + `11.74 km E (90.5°)` of Dabok RWY 26 (check approach noise) |
| 16 | `khemli` | **Khemli** | `fertile-flat` | NE-Clean (Mavli Rd) | `24.67676, 73.84887` | 17.1 / 22.0 | Mavli (Over-Exploited 131.5%) | 56 / 66 | **Gram Panchayat** (Ghasa/Mavli; verify edge vs Asana/Nandwel) — Rural Rules 2026 | ₹240 | Cleanest General/OBC titles + 1-acre budget + perpendicular (`325.7°`) to Dabok; **131.5% OE Mavli** requires deep bore + lined *talai* + NABL F/TDS test |
| 17 | `ghasa` | **Ghasa** | `fertile-flat` | NE-Clean (Ghasa/Mavli) | `24.76620, 73.82508` | 23.1 / 27.0 | Mavli (Over-Exploited 131.5%) | 58 / 68 | **Gram Panchayat** (Ghasa HQ) — Rural Rules 2026 | ₹210 | Zero airport/industrial impact + clean titles + 48k–55k sq ft; **131.5% OE Mavli** groundwater stress |
| 18 | `palana_khurd` | **Palana Khurd (Palana Belt)** | `fertile-flat` | NE-Clean (Mavli Periphery) | `24.80235, 73.86983` | 28.9 / 32.0* | Mavli (Over-Exploited 131.5%) | 52 / 63 | **Gram Panchayat** (Ghasa/Mavli) — Rural Rules 2026 | ₹185 | Deepest flat acreage value; *Outer 30 km Rim + highest Mavli 131.5% OE drawdown & EC/F risk |

---

## 6. Targeted Wave 1 Fix Requests (Surgical Patch List)

All 4 Wave 1 workers have small, cleanly scoped surgical fixes (no full rewrites needed):

1. **`@zoning-legal` (Fix BLOCK-01):**
   * In `zoning-legal.json` & `zoning-legal.md`:
     * Add dedicated `corridor_jurisdiction_mapping` rows for **`Karanpur` (Vallabhnagar Tehsil, active Gram Panchayat — Rural Rules 2026, Low Sec 42 risk, AAI RWY 26 noise/CCZM check @ 6.59 km ENE)** and **`Nagda (Bagela Lake Valley)` (Badgaon Tehsil, UDA 70-village expansion — Urban 90-A + mandatory written UDA TP letter + 300 m ASI Sas-Bahu Temple AMASR buffer + Bagela Lake HFL + Eklingji RF boundary)**.
     * Downgrade **`Sakroda`** from `"Favorable"` to **`HARD_VETO / AUTO-REJECT`** (3.25 km SE of Bichhri, 3.5 km E of Udaisagar Berach outflow, 4.5 km from Debari smelter) and add `Sakroda` + `Tidi` (Zawar ML 03/89) + `Umarda` (fluorosis) to `hard_auto_reject_list` (`REJECT-03`).
     * Update `Ghasiyar` note to reflect exact `4.62 km` edge clearance north of Sajjangarh ESZ vertex `E01` (cleanly outside ESZ), and note `Urban Rules 2026` notification date `2026-11-10` (Gazette `2026-11-12`).

2. **`@market-airbnb` (Fix BLOCK-01 & BLOCK-06):**
   * In `market-airbnb.json` & `market-airbnb.md`:
     * Add dedicated `corridor_land_benchmarks` entries (with verified 2026 rates normalized to sq ft, Kachcha Bigha `17,424`, Pucca Bigha `27,225`, Acre `43,560`, DLC bands, & livability notes) for **`Karanpur (Vallabhnagar Dam Belt)`** and **`Nagda (Bagela Lake Valley)`**, and split **`Majawad`** cleanly from excluded `Kathar`.
     * Tag vetoed/excluded pockets (`Sakroda`, `Umarda`, `Tidi`, `Paduna`, `Kathar`, `Lakhawali/Kavita`, `Chirwa`, `Dabok`, `Keora/Kewda`) with an explicit `"status": "VETOED_OR_EXCLUDED"` field + reason, and remove `Sakroda` & `Chirwa Outer` from `integrated_homestay_revenue_model.*.pockets` (replace with `Karanpur` and `Nagda (Bagela Lake Valley)`).
     * Add the **Balanced 8-Cow Whole-Farm OPEX** tier (`₹76,500/mo` / `₹9,18,000/yr`, matching `setup-costing`'s `₹58,000` cowshed sub-OPEX + `₹18,500` farm/house/pool utilities) and its corresponding Airbnb offset percentages (`47.8%` Hill-Valley Base / `14.5%` Fertile-Flat Base) to `farm_opex_vs_airbnb_offset`.

3. **`@water-terrain` (Fix BLOCK-03 & BLOCK-04):**
   * In `water-terrain.json` & `water-terrain.md`:
     * Correct the HDPE *talai* specification so geometry and volume match exact prismoidal math (recommended: **`13.0 m × 11.0 m` top × `3.5 m` deep, `1:1` slopes → `263,667 L` gross / `184,567 L` net usable = `40.1 days`, footprint `1,539 sq ft`**).
     * Correct **`Karanpur`**'s airport noise assessment (`6.59 km` at `53.7° ENE` of Dabok ARP `24.6183, 73.8928` — `18.3°` off RWY 26 centerline, NOT perpendicular! Flag Moderate–High AAI CCZM / on-site jet-noise check).
     * Add `nearest_sajjangarh_esz_edge_km` (distance to closest `E01–E20` vertex: `Ghasiyar = 4.62 km`, `Popalti = 5.75 km`, `Iswal = 6.86 km`) to `exclusion_clearance_audit`, sync Dabok ARP to `24.6183, 73.8928`, fix the minor `kaya` narrative typo (`"68 12-month"` → `"67 12-month"`), and add explicit micro-siting note on `Nagda` (`78/82` applies ONLY within ~1.5 km Bagela Lake seepage lens).

4. **`@setup-costing` (Fix BLOCK-02, BLOCK-05 & BLOCK-06):**
   * In `setup-costing.json` & `setup-costing.md`:
     * Replace all references to repealed *"Rural Areas Conversion Rules, 2007 (Rule 7)"* with **Rajasthan Land Revenue (Use of Agricultural Land for Non-Agricultural Purposes in Rural Areas) Rules, 2026** (eff. 2 Nov 2026: **1,000 sq m / 10,764 sq ft** residential cap, ₹2,000 fee + 5% DLC premium, 4× penalty, rooftop solar inside converted block). Explicitly show how the 30,000 sq ft layout places house + Airbnb + pool + caretaker (`4,400 sq ft` core + patio/parking buffer ≤ `10,764 sq ft`) inside the converted envelope while keeping farm/orchard/cowshed/talai agricultural.
     * Correct farmhouse setbacks in `master_site_layout_30k_sqft` & `sources` from `9.0 m` to **`3.0 m` side/rear** per Model Rajasthan Building Regulations, 2025 (Reg 4.2 Table-1 Serial No. 2), and add **Income-tax Act, 2025 Section 82** alongside legacy Section 54.
     * Re-compute proportional, non-overlapping `0–100` `(x, y, w, h)` layout rectangles in `master_site_layout_30k_sqft.zones` so every zone's rendered area `w × h × 3` matches `area_sqft` within ±5% (summing to `30,000 sq ft`) and align `farm_pond_talai` footprint (`~1,500–1,550 sq ft`) with `water-terrain`'s corrected *talai*.
     * Fix `hybrid_stone_front_precast_sides.blended_rate_default` from `643` to **`566`** (wall-only) with barbed wire (`₹75–80/rft`) explicitly parameterized so `dashboard-dev` cannot double-count; align minor stone/solar default rates with BOQ lines; label `cowshed_engineering_and_economics.monthly_opex_inr` explicitly as `"Cowshed + Caretaker Sub-OPEX"` and note ~85–90% dung collection efficiency for biogas.

---
*End of Critique Gate 1 Audit — Ready for Coordinator dispatch of targeted Wave 1 patches.*


---

## 7. Loop 2 Re-Verification & Final Sign-Off

**Re-Verification Date:** 2026-12-06  
**Final Verdict:** **`PASS` — CLEARED FOR `data/udaipur-farmhouse-data.json` SCHEMA LOCK**

All 8 revised Wave 1 deliverables (`zoning-legal.{md,json}`, `water-terrain.{md,json}`, `market-airbnb.{md,json}`, `setup-costing.{md,json}`) were programmatically re-audited via Python across every blocking item and the buyer's `#12` deferred-cowshed preference update. **Result: 100% PASS (0 blocking failures remaining).**

| Audit Check | Verification Result | Programmatic Proof |
|---|---|---|
| **BLOCK-01: Exact 18-Village Alignment & `Sakroda` Hard Veto** | **PASS** | `water-terrain` (18 `id`s) == `zoning-legal` (18 `FINALIST_18` `canonical_id`s) == `market-airbnb` (18 `ACTIVE` `canonical_id`s), symmetric set diff = `∅` (`12 hill-valley` = 66.7%, `6 fertile-flat` = 33.3%). `Karanpur` (`₹170/₹230/₹310` sq ft, active Vallabhnagar GP) & `Nagda (Bagela Lake Valley)` (`₹340/₹440/₹600` sq ft, UDA 70-village + 300 m ASI Sas-Bahu buffer) added cleanly across all 3 files; `Majawad` (`₹170/₹240/₹340` sq ft, 1945/46 Forest NOC) split from excluded `Kathar`; **`Sakroda`** downgraded to `HARD_VETO / AUTO-REJECT` everywhere & added with `Tidi` & `Umarda` to `REJECT-03`; 0 unit-conversion errors across all 27 `market-airbnb` pockets; `integrated_homestay_revenue_model` replaced `Sakroda`/`Chirwa` with `Karanpur`/`Nagda`. |
| **BLOCK-02: `setup-costing` Statutory Alignment** | **PASS** | Repealed 2007 Rural Rules fully replaced with **Rajasthan Rural Conversion Rules, 2026** (eff. 2 Nov 2026: `1,000 sq m` / `10,764 sq ft` cap; mapped `7,770 sq ft` converted residential block vs. `22,230 sq ft` agri balance), UDA farmhouse side/rear setbacks fixed to **`3.0 m`** (Model Building Regulations 2025, Reg 4.2 Table-1 #2), **Income-tax Act, 2025 Section 82** added alongside legacy Section 54, and ₹4L registration fee cap noted in both `.json` and `.md`. |
| **BLOCK-03: `water-terrain` *Talai* Prismoidal Volume & Sync** | **PASS** | HDPE *talai* resized to **`13.0 m × 11.0 m` top (`6.0 m × 4.0 m` bottom, `3.5 m` deep, `1:1` slopes, `1,539 sq ft`)** → exact prismoidal volume **`263,667 L` gross / `184,567 L` net = `40.1 days`** (8 cows) or **`46.1 days`** (0 cows Years 1–3, `5,622 L/day` net fresh). Dabok ARP synced to **`24.6183, 73.8928`**; `kaya` narrative typo (`68` → `67`) fixed. |
| **BLOCK-04: `Karanpur` RWY 26 Bearing, ESZ Edge Distances & `Nagda` Micro-Siting** | **PASS** | `Karanpur` explicitly flagged `aai_airport_noise_flag: MODERATE-HIGH` (**`6.59 km` @ `53.7° ENE`** of Dabok ARP — `18.3°` off RWY 26 centerline) across `water-terrain`, `zoning-legal`, and `market-airbnb`. Exact `nearest_sajjangarh_esz_edge_km` (`Ghasiyar = 4.62 km`, `Popalti = 5.75 km`, `Iswal = 6.86 km`, `Nagda = 8.66 km`) populated for all 18 villages. `Nagda` `micro_siting_condition` (`~1.5 km` Bagela seepage lens) documented. |
| **BLOCK-05: Zero-Distortion 2D Layout, Hybrid Wall Rate & Deferred Cowshed** | **PASS** | `master_site_layout_30k_sqft` `100×100` grid verified: **9 zones, 10,000/10,000 cells, 0 overlaps, 0 blank voids, `0.00%` area distortion** (`w × h × 3 == area_sqft` summing to `30,000 sq ft`), `farm_pond_talai = 1,560 sq ft` synced to `water-terrain`, covered footprint `2,640 + 360 = 3,000 sq ft` (exact `10.0%` UDA cap). Hybrid wall `blended_rate_default` fixed to **`566`** (`₹77/rft` barbed wire separate); all 3 BOQ totals (`₹34.80L / ₹43.50L / ₹49.80L`) exact; `deferred_cowshed_biogas_option` verified (`Balanced` drops to **`₹41.13L`** / `₹1.461 Cr` all-in when biogas + starter cow plinth deferred to Years 3–5, keeping E/SE zone reserved & Year-1 bamboo/neem screen planted). |
| **BLOCK-06 & `#12`: OPEX Reconciliation (`0 / 5 / 8 / 10` Cows)** | **PASS** | `market-airbnb` Whole-Farm OPEX (`₹32,000` / `₹58,000` / `₹76,500` / `₹96,000` per month for `0 / 5 / 8 / 10` cows) reconciled 1:1 with `setup-costing`'s explicitly labeled `Cowshed + Caretaker Sub-OPEX` (`₹18,000` / `₹43,500` / `₹58,000` / `₹70,500`). Verified Airbnb offsets: **`0-cow` Years 1–3 (`₹32k/mo`)** → Hill-Valley Base **`114.3%` (`+₹4,589/mo` cash surplus!)**, Fertile-Flat Base **`34.7%` (`₹20,901/mo` OOP)**; **`8-cow` Mature (`₹76.5k/mo`)** → Hill-Valley Base **`47.8%` (`₹39,911/mo` OOP)**, Fertile-Flat Base **`14.5%` (`₹65,401/mo` OOP)**. |

> **Implementation Note for Schema Lock / `dashboard-dev`:** When reading `market-airbnb.json → farm_opex_vs_airbnb_offset.balanced_8_cows_monthly_inr`, use `balanced_8_cows_total_monthly_inr` (`76500`) directly rather than summing all keys in that object, as it contains two informative subtotal keys (`cowshed_caretaker_sub_opex_subtotal_inr: 58000` and `house_farm_utilities_maint_subtotal_inr: 18500`) alongside the 7 line items.

**Gate 1 Status: `PASS` — Proceed to lock `data/udaipur-farmhouse-data.json` and launch Wave 3 (`dashboard-dev` + `report-writer`).**

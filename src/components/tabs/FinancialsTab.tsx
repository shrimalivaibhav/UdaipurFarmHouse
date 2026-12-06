"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Home,
  Scale,
  TrendingUp,
  Info,
  ArrowLeftRight,
} from "lucide-react";
import {
  dataset,
  VILLAGES,
  BuyerConfig,
  formatInr,
  formatLakhs,
  formatCrores,
  formatNumber,
} from "@/lib/dataset";
import type { Archetype } from "@/types/farmhouse";

interface FinancialsTabProps {
  buyerConfig: BuyerConfig;
  initialVillageId: string | null;
}

type WallType = "precast" | "hybrid" | "stone";
type SolarTier = "3kw-ongrid" | "4kw-hybrid" | "5kw-hybrid";
type AirbnbScenarioKey = "Conservative" | "Base" | "Upside";
type HerdTierKey =
  | "zeroCowsYears1To3"
  | "lean5Cows"
  | "balanced8Cows"
  | "full10Cows";

interface AirbnbScenarioRow {
  scenario: AirbnbScenarioKey;
  pocket_type: string;
  blended_occupancy_pct: number;
  total_occupied_nights_yr: number;
  blended_adr_inr: number;
  gross_annual_revenue_inr: number;
  ota_commission_pct: number;
  ota_commission_inr: number;
  variable_turnover_costs_inr: number;
  fixed_hospitality_overhead_inr: number;
  net_annual_income_inr: number;
  net_monthly_avg_inr: number;
}

function cowsCountToHerdKey(cows: 0 | 5 | 8 | 10): HerdTierKey {
  if (cows === 0) return "zeroCowsYears1To3";
  if (cows === 5) return "lean5Cows";
  if (cows === 8) return "balanced8Cows";
  return "full10Cows";
}

export default function FinancialsTab({
  buyerConfig,
  initialVillageId,
}: FinancialsTabProps) {
  // --- Section A: Mewar Area-Unit Converter ---
  const cf = dataset.mewarAreaUnits.conversion_factors as Record<
    string,
    number
  >;
  const [sqftArea, setSqftArea] = useState<number>(buyerConfig.targetSqft);
  const [unitRateSqft, setUnitRateSqft] = useState<number>(350);
  const [activeTehsil, setActiveTehsil] = useState<string>(
    dataset.mewarAreaUnits.tehsil_conventions[0]?.tehsil ?? "Girwa"
  );

  // --- Section B: Interactive CAPEX Simulator ---
  const [selectedPresetVillageId, setSelectedPresetVillageId] = useState<string>(
    initialVillageId ?? ""
  );
  const [plotSqft, setPlotSqft] = useState<number>(buyerConfig.targetSqft);
  const [landRateSqft, setLandRateSqft] = useState<number>(350);
  const [ownership, setOwnership] = useState<"sole_female" | "male_joint">(
    "sole_female"
  );
  const [registryBasis, setRegistryBasis] = useState<"full_market" | "dlc_split">(
    "full_market"
  );
  const [wallType, setWallType] = useState<WallType>("hybrid");
  const [includeBarbedWire, setIncludeBarbedWire] = useState<boolean>(true);
  const [borewellDepthFt, setBorewellDepthFt] = useState<number>(450);
  const [solarTier, setSolarTier] = useState<SolarTier>("4kw-hybrid");
  const [deferCowshedBiogas, setDeferCowshedBiogas] = useState<boolean>(
    buyerConfig.cowsCount === 0
  );
  const [caretakerSqft, setCaretakerSqft] = useState<number>(320);
  const [dedicatedTransformer, setDedicatedTransformer] =
    useState<boolean>(false);
  const [showLtcgModalNote, setShowLtcgModalNote] = useState<boolean>(true);
  const [buildTierLabel, setBuildTierLabel] = useState<
    "lean" | "balanced" | "premium"
  >("balanced");

  // --- Section C: Monthly Whole-Farm OPEX vs Airbnb Offset ---
  const [herdTierKey, setHerdTierKey] = useState<HerdTierKey>(
    cowsCountToHerdKey(buyerConfig.cowsCount)
  );
  const [airbnbArchetype, setAirbnbArchetype] =
    useState<Archetype>("hill-valley");
  const [airbnbScenario, setAirbnbScenario] =
    useState<AirbnbScenarioKey>("Base");

  // Sync plot size & cowshed phase when user updates global BuyerConfigBar
  useEffect(() => {
    setPlotSqft(buyerConfig.targetSqft);
    setSqftArea(buyerConfig.targetSqft);
    setDeferCowshedBiogas(buyerConfig.cowsCount === 0);
    setHerdTierKey(cowsCountToHerdKey(buyerConfig.cowsCount));
  }, [buyerConfig.targetSqft, buyerConfig.cowsCount]);

  // Sync if user jumped here from a village card or map drawer
  useEffect(() => {
    if (!initialVillageId) return;
    const v = VILLAGES.find((x) => x.id === initialVillageId);
    if (v) {
      setSelectedPresetVillageId(v.id);
      setLandRateSqft(v.rateSqftMid);
      setUnitRateSqft(v.rateSqftMid);
      setAirbnbArchetype(v.archetype);
    }
  }, [initialVillageId]);

  const applyBuildPreset = (
    preset: "lean" | "balanced-deferred" | "balanced-upfront" | "premium"
  ) => {
    if (preset === "lean") {
      setBuildTierLabel("lean");
      setWallType("precast");
      setIncludeBarbedWire(true);
      setBorewellDepthFt(400);
      setSolarTier("3kw-ongrid");
      setDeferCowshedBiogas(true);
      setCaretakerSqft(275);
      setDedicatedTransformer(false);
    } else if (preset === "balanced-deferred") {
      setBuildTierLabel("balanced");
      setWallType("hybrid");
      setIncludeBarbedWire(true);
      setBorewellDepthFt(450);
      setSolarTier("4kw-hybrid");
      setDeferCowshedBiogas(true);
      setCaretakerSqft(320);
      setDedicatedTransformer(false);
    } else if (preset === "balanced-upfront") {
      setBuildTierLabel("balanced");
      setWallType("hybrid");
      setIncludeBarbedWire(true);
      setBorewellDepthFt(450);
      setSolarTier("4kw-hybrid");
      setDeferCowshedBiogas(false);
      setCaretakerSqft(320);
      setDedicatedTransformer(false);
    } else {
      setBuildTierLabel("premium");
      setWallType("stone");
      setIncludeBarbedWire(false);
      setBorewellDepthFt(500);
      setSolarTier("5kw-hybrid");
      setDeferCowshedBiogas(true);
      setCaretakerSqft(350);
      setDedicatedTransformer(true);
    }
  };

  // CAPEX dynamic calculation anchored strictly to canonical unit rates in setupCostingAndCapex
  const capex = useMemo(() => {
    const landCostInr = plotSqft * landRateSqft;
    const landCostLakhs = landCostInr / 100_000;

    // Stamp Duty & Registration per Feb 2026 F. 4(2)FD/Tax/2026-132
    const statutoryPct = ownership === "sole_female" ? 0.0765 : 0.0898;
    const stampDutyLakhs =
      registryBasis === "full_market"
        ? landCostLakhs * statutoryPct
        : landCostLakhs * 0.55 * statutoryPct; // Illustrative DLC-split basis (carries severe LTCG Sec 54/82 & black-cash risk)

    // Legal DD + Brokerage (1.0% lean, 1.5% balanced/premium)
    const brokeragePct = buildTierLabel === "lean" ? 0.01 : 0.015;
    const legalAdvocateLakhs =
      buildTierLabel === "lean"
        ? 0.75
        : buildTierLabel === "premium"
        ? 1.2
        : 1.0;
    const legalBrokerageLakhs =
      legalAdvocateLakhs + landCostLakhs * brokeragePct;

    // Conversion & Survey (Rural Rules 2026 / 90-A)
    const conversionLakhs =
      buildTierLabel === "lean" ? 2.0 : buildTierLabel === "premium" ? 3.5 : 3.0;

    // Perimeter rft scaled proportionally to 700 rft @ 30,000 sq ft (200 x 150 ft)
    const perimeterRft = Math.round(700 * Math.sqrt(plotSqft / 30000));
    const wallRatePerRft =
      wallType === "precast" ? 420 : wallType === "hybrid" ? 566 : 1000;
    const wireRatePerRft = includeBarbedWire
      ? wallType === "precast"
        ? 66
        : 77
      : 0;
    const gatesLakhs =
      wallType === "precast" ? 1.25 : wallType === "hybrid" ? 1.65 : 1.9;
    const wallAndGatesLakhs =
      (perimeterRft * (wallRatePerRft + wireRatePerRft)) / 100_000 + gatesLakhs;

    // Water Infra: Borewell depth delta + HDPE talai & recharge pits
    // Balanced baseline @ 450 ft = ₹5.10L (VES 0.22 + drilling/casing/pump/10kL/talai)
    const baseWaterLakhs =
      buildTierLabel === "lean" ? 3.6 : buildTierLabel === "premium" ? 6.1 : 5.1;
    const baselineDepth =
      buildTierLabel === "lean" ? 400 : buildTierLabel === "premium" ? 500 : 450;
    const depthDeltaLakhs = ((borewellDepthFt - baselineDepth) * 125) / 100_000;
    const waterInfraLakhs = Math.max(2.6, baseWaterLakhs + depthDeltaLakhs);

    // Electricity (AVVNL 3-Phase +/- Dedicated 25 kVA Transformer)
    const electricityLakhs = dedicatedTransformer
      ? 3.6
      : buildTierLabel === "lean"
      ? 1.6
      : 2.6;

    // Gas & Bio-Energy (LPG vs LPG + Deenbandhu Biogas + Vermi Beds)
    const lpgOnlyLakhs =
      buildTierLabel === "lean"
        ? 0.15
        : buildTierLabel === "premium"
        ? 0.2
        : 0.18;
    const gasBioLakhs = deferCowshedBiogas
      ? lpgOnlyLakhs
      : buildTierLabel === "lean"
      ? 1.0
      : buildTierLabel === "premium"
      ? 1.65
      : 1.4;

    // Starter Solar + Solar Water Heater
    const solarLakhs =
      solarTier === "3kw-ongrid"
        ? 2.15
        : solarTier === "4kw-hybrid"
        ? 3.55
        : 4.7;

    // Caretaker/Storage Room + Solar Lights/CCTV
    const caretakerRate =
      buildTierLabel === "lean"
        ? 1350
        : buildTierLabel === "premium"
        ? 1500
        : 1450;
    const cctvLightsLakhs =
      buildTierLabel === "lean"
        ? 0.49
        : buildTierLabel === "premium"
        ? 0.75
        : 0.66;
    const caretakerLakhs =
      (caretakerSqft * caretakerRate) / 100_000 + cctvLightsLakhs;

    // Soil Prep, WBM Track, Drip, Orchard, Greenbelt +/- 4-Cow Plinth
    // Deferring cowshed plinth saves ₹1.15L in Balanced (₹0.65L in Lean)
    const soilOrchardBaseLakhs =
      buildTierLabel === "lean"
        ? deferCowshedBiogas
          ? 2.85
          : 3.5
        : buildTierLabel === "premium"
        ? 3.6
        : deferCowshedBiogas
        ? 3.2
        : 4.35;

    // Contingency buffer
    const contingencyLakhs =
      buildTierLabel === "lean"
        ? 2.27
        : buildTierLabel === "premium"
        ? 0.94
        : 1.44;

    const totalSetupLakhs =
      stampDutyLakhs +
      legalBrokerageLakhs +
      conversionLakhs +
      wallAndGatesLakhs +
      waterInfraLakhs +
      electricityLakhs +
      gasBioLakhs +
      solarLakhs +
      caretakerLakhs +
      soilOrchardBaseLakhs +
      contingencyLakhs;

    const totalAllInLakhs = landCostLakhs + totalSetupLakhs;
    const headroomLakhs = buyerConfig.totalBudgetLakhs - totalAllInLakhs;

    const breakdownItems = [
      {
        name: "Stamp Duty & Reg.",
        lakhs: Number(stampDutyLakhs.toFixed(2)),
        group: "Statutory",
      },
      {
        name: "Legal, Brokerage & Conv.",
        lakhs: Number((legalBrokerageLakhs + conversionLakhs).toFixed(2)),
        group: "Statutory",
      },
      {
        name: "Boundary Wall & Gates",
        lakhs: Number(wallAndGatesLakhs.toFixed(2)),
        group: "Civil",
      },
      {
        name: "Water (Bore + Talai)",
        lakhs: Number(waterInfraLakhs.toFixed(2)),
        group: "Utilities",
      },
      {
        name: "Power + Solar + Gas",
        lakhs: Number((electricityLakhs + solarLakhs + gasBioLakhs).toFixed(2)),
        group: "Utilities",
      },
      {
        name: "Caretaker + CCTV",
        lakhs: Number(caretakerLakhs.toFixed(2)),
        group: "Civil",
      },
      {
        name: "Farm, Orchard & Buffer",
        lakhs: Number((soilOrchardBaseLakhs + contingencyLakhs).toFixed(2)),
        group: "Farm",
      },
    ];

    return {
      landCostInr,
      landCostLakhs,
      stampDutyLakhs,
      legalBrokerageLakhs,
      conversionLakhs,
      wallAndGatesLakhs,
      waterInfraLakhs,
      electricityLakhs,
      gasBioLakhs,
      solarLakhs,
      caretakerLakhs,
      soilOrchardBaseLakhs,
      contingencyLakhs,
      totalSetupLakhs,
      totalAllInLakhs,
      headroomLakhs,
      perimeterRft,
      breakdownItems,
    };
  }, [
    plotSqft,
    landRateSqft,
    ownership,
    registryBasis,
    buildTierLabel,
    wallType,
    includeBarbedWire,
    borewellDepthFt,
    dedicatedTransformer,
    deferCowshedBiogas,
    solarTier,
    caretakerSqft,
    buyerConfig.totalBudgetLakhs,
  ]);

  // --- Section C Calculations ---
  const opexTiers = dataset.airbnbAndOpexModel.wholeFarmOpexTiers;
  const activeOpexTier = opexTiers[herdTierKey];

  const revenueModel = dataset.airbnbAndOpexModel.revenueModel as {
    hill_valley_scenic: { scenarios: AirbnbScenarioRow[] };
    fertile_flat_agri: { scenarios: AirbnbScenarioRow[] };
    execution_caveat: string;
  };
  const airroi = (
    dataset.airbnbAndOpexModel.marketBenchmarks2026 as {
      airroi_12m_to_oct_2026: {
        active_listings: number;
        yoy_listing_growth_pct: number;
        yoy_avg_revenue_change_pct: number;
        avg_annual_gross_revenue_inr: number;
        median_adr_inr: number;
        avg_occupancy_pct: number;
      };
    }
  ).airroi_12m_to_oct_2026;

  const activeAirbnbScenarios =
    airbnbArchetype === "hill-valley"
      ? revenueModel.hill_valley_scenic.scenarios
      : revenueModel.fertile_flat_agri.scenarios;

  const activeAirbnb =
    activeAirbnbScenarios.find((s) => s.scenario === airbnbScenario) ??
    activeAirbnbScenarios[1];

  const effectiveAirbnbMonthlyInr = buyerConfig.airbnbEnabled
    ? activeAirbnb.net_monthly_avg_inr
    : 0;

  const offsetPct =
    activeOpexTier.totalMonthlyInr > 0
      ? (effectiveAirbnbMonthlyInr / activeOpexTier.totalMonthlyInr) * 100
      : 0;
  const netMonthlyBalance =
    effectiveAirbnbMonthlyInr - activeOpexTier.totalMonthlyInr;

  const opexVsAirbnbChart = useMemo(() => {
    const keys: HerdTierKey[] = [
      "zeroCowsYears1To3",
      "lean5Cows",
      "balanced8Cows",
      "full10Cows",
    ];
    return keys.map((k) => {
      const tier = opexTiers[k];
      return {
        tier: tier.cows === 0 ? "0 Cows (Yrs 1–3)" : `${tier.cows} Cows`,
        opex: tier.totalMonthlyInr,
        airbnbNet: effectiveAirbnbMonthlyInr,
      };
    });
  }, [opexTiers, effectiveAirbnbMonthlyInr]);

  const phase12 = dataset.setupCostingAndCapex.phase1And2Roadmap as {
    separation_note: string;
    items: {
      phase: string;
      item: string;
      indicative_budget_lakhs: { min: number; typical: number; max: number };
      notes?: string;
      ltcg_section_54_82_note?: string;
    }[];
    total_phase1_2_indicative_lakhs: { min: number; typical: number; max: number };
  };

  const selectedTehsilRow =
    dataset.mewarAreaUnits.tehsil_conventions.find(
      (t) => t.tehsil === activeTehsil
    ) ?? dataset.mewarAreaUnits.tehsil_conventions[0];

  const budgetCapLakhs = buyerConfig.totalBudgetLakhs;
  const budgetPctUsed = buyerConfig.budgetUnlimited
    ? 100
    : Math.min(100, (capex.totalAllInLakhs / budgetCapLakhs) * 100);
  const budgetStatus = buyerConfig.budgetUnlimited
    ? "safe"
    : capex.totalAllInLakhs <= budgetCapLakhs * 0.985
    ? "safe"
    : capex.totalAllInLakhs <= budgetCapLakhs
    ? "tight"
    : "over";

  return (
    <div className="space-y-8">
      {/* SECTION A: MEWAR AREA-UNIT CONVERTER */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta-700 bg-terracotta-50 border border-terracotta-200 px-2.5 py-0.5 rounded-full mb-2">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              56.25% Kachcha vs. Pucca Bigha Price-Trap Guard
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              A. Mewar Area-Unit Converter & Tehsil Convention Guide
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1 max-w-3xl">
              {dataset.mewarAreaUnits.critical_warning}
            </p>
          </div>
        </div>

        {/* Tehsil Presets */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-charcoal-500">
            Select Tehsil to inspect local broker Bigha convention:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {dataset.mewarAreaUnits.tehsil_conventions.map((t) => (
              <button
                key={t.tehsil}
                type="button"
                onClick={() => setActiveTehsil(t.tehsil)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  activeTehsil === t.tehsil
                    ? "bg-aravalli-600 text-white border-aravalli-600"
                    : "bg-sandstone-50 text-charcoal-700 border-sandstone-200 hover:bg-sandstone-100"
                }`}
              >
                {t.tehsil} ({t.district})
              </button>
            ))}
          </div>
          {selectedTehsilRow && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 text-xs text-amber-950 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <strong>Official Jamabandi:</strong>{" "}
                {selectedTehsilRow.official_record}
              </span>
              <span>
                <strong>Local Broker Quote Practice:</strong>{" "}
                {selectedTehsilRow.local_broker_practice}
              </span>
            </div>
          )}
        </div>

        {/* Bidirectional Unit Inputs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
          {[
            {
              label: "Square Feet (sq ft)",
              factor: 1,
              decimals: 0,
            },
            {
              label: "Kachcha Bigha (17,424)",
              factor: cf.kachcha_bigha_sqft,
              decimals: 3,
            },
            {
              label: "Pucca Bigha (27,225)",
              factor: cf.pucca_bigha_sqft,
              decimals: 3,
            },
            {
              label: "Kachcha Biswa (871.2)",
              factor: cf.kachcha_biswa_sqft,
              decimals: 2,
            },
            {
              label: "Acre (43,560)",
              factor: cf.acre_sqft,
              decimals: 3,
            },
            {
              label: "Hectare (107,639)",
              factor: cf.hectare_sqft,
              decimals: 4,
            },
          ].map((u) => {
            const val = sqftArea / u.factor;
            return (
              <div
                key={u.label}
                className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3 space-y-1"
              >
                <label className="text-[11px] font-medium text-charcoal-600 block">
                  {u.label}
                </label>
                <input
                  type="number"
                  step={u.factor === 1 ? 500 : 0.05}
                  min={0}
                  value={Number(val.toFixed(u.decimals))}
                  onChange={(e) => {
                    const num = parseFloat(e.target.value);
                    if (!Number.isNaN(num) && num >= 0) {
                      setSqftArea(num * u.factor);
                    }
                  }}
                  className="w-full rounded-lg border border-sandstone-300 bg-white px-2.5 py-1.5 text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-aravalli-500"
                />
              </div>
            );
          })}
        </div>

        {/* Live Price Per Unit Trap Visualizer */}
        <div className="rounded-xl bg-aravalli-50/50 border border-aravalli-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label
              htmlFor="converter-rate"
              className="text-xs font-semibold text-charcoal whitespace-nowrap"
            >
              Quote Rate (₹/sq ft):
            </label>
            <input
              id="converter-rate"
              type="number"
              min={50}
              max={2000}
              step={10}
              value={unitRateSqft}
              onChange={(e) => setUnitRateSqft(Number(e.target.value) || 0)}
              className="w-24 rounded-lg border border-aravalli-300 bg-white px-2.5 py-1.5 text-sm font-bold tabular-nums text-charcoal"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 text-xs tabular-nums">
            <div>
              <div className="text-charcoal-500">Per Kachcha Bigha</div>
              <div className="font-bold text-charcoal">
                {formatLakhs((unitRateSqft * cf.kachcha_bigha_sqft) / 100000, 2)}
              </div>
            </div>
            <div>
              <div className="text-charcoal-500">Per Pucca Bigha (+56.25%)</div>
              <div className="font-bold text-aravalli-700">
                {formatLakhs((unitRateSqft * cf.pucca_bigha_sqft) / 100000, 2)}
              </div>
            </div>
            <div>
              <div className="text-charcoal-500">Per Acre</div>
              <div className="font-bold text-charcoal">
                {formatLakhs((unitRateSqft * cf.acre_sqft) / 100000, 2)}
              </div>
            </div>
            <div>
              <div className="text-charcoal-500">Total for {formatNumber(Math.round(sqftArea))} sq ft</div>
              <div className="font-bold text-aravalli-800">
                {formatCrores(sqftArea * unitRateSqft, 2)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: INTERACTIVE ₹1.50 CR ALL-IN CAPEX SIMULATOR */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              B. Interactive ₹1.50 Cr All-In Phase 0 CAPEX Simulator
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Model land + statutory stamp duty (Feb 2026 Rajasthan surcharge) + perimeter wall (zero wire double-count) + borewell/<em>talai</em> + solar + deferred cowshed savings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Load village mid rate"
              value={selectedPresetVillageId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedPresetVillageId(id);
                const v = VILLAGES.find((x) => x.id === id);
                if (v) {
                  setLandRateSqft(v.rateSqftMid);
                  setUnitRateSqft(v.rateSqftMid);
                }
              }}
              className="rounded-lg border border-sandstone-300 bg-sandstone-50 px-3 py-1.5 text-xs font-medium text-charcoal"
            >
              <option value="">Load any of 18 villages…</option>
              {VILLAGES.map((v) => (
                <option key={v.id} value={v.id}>
                  #{v.overallRank} {v.name} (₹{v.rateSqftMid}/sq ft)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 Build Preset Buttons */}
        <div className="flex flex-wrap gap-2">
          {[
            {
              id: "lean" as const,
              label: "Lean Deferred (₹33.30L setup)",
              active: buildTierLabel === "lean" && deferCowshedBiogas,
            },
            {
              id: "balanced-deferred" as const,
              label: "Balanced Deferred Default (₹41.13L setup)",
              active: buildTierLabel === "balanced" && deferCowshedBiogas,
            },
            {
              id: "balanced-upfront" as const,
              label: "Balanced Upfront Biogas (₹43.50L setup)",
              active: buildTierLabel === "balanced" && !deferCowshedBiogas,
            },
            {
              id: "premium" as const,
              label: "Premium Stone + 5kW (₹48.35L setup)",
              active: buildTierLabel === "premium",
            },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyBuildPreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                p.active
                  ? "bg-aravalli-600 text-white border-aravalli-600 shadow-sm"
                  : "bg-white text-charcoal-700 border-sandstone-300 hover:bg-sandstone-50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Live ₹1.50 Cr Budget Progress Bar */}
        <div
          className={`rounded-xl p-4 border ${
            budgetStatus === "safe"
              ? "bg-aravalli-50/60 border-aravalli-200"
              : budgetStatus === "tight"
              ? "bg-amber-50/70 border-amber-300"
              : "bg-veto-50 border-veto-200"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-3 mb-2">
            <div>
              <div className="text-xs font-medium text-charcoal-600">
                Total All-In Phase 0 Outlay (Land + Turnkey Setup)
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-charcoal tabular-nums">
                {formatCrores(capex.totalAllInLakhs * 100000, 2)}{" "}
                <span className="text-sm font-medium text-charcoal-500">
                  {buyerConfig.budgetUnlimited
                    ? `(${formatLakhs(capex.landCostLakhs, 1)} land + ${formatLakhs(capex.totalSetupLakhs, 2)} setup)`
                    : `/ ₹${(budgetCapLakhs / 100).toFixed(2)} Cr Cap (${formatLakhs(capex.landCostLakhs, 1)} land + ${formatLakhs(capex.totalSetupLakhs, 2)} setup)`}
                </span>
              </div>
            </div>
            <div className="text-right tabular-nums">
              {buyerConfig.budgetUnlimited ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-aravalli-600 text-white text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Unconstrained Budget Mode
                </span>
              ) : capex.headroomLakhs >= 0 ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-aravalli-600 text-white text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {formatLakhs(capex.headroomLakhs, 2)} Under Budget
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-veto-600 text-white text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Over Cap by {formatLakhs(Math.abs(capex.headroomLakhs), 2)}
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-3 bg-white/90 rounded-full overflow-hidden border border-sandstone-200">
            <div
              className={`h-full transition-all duration-300 ${
                budgetStatus === "safe"
                  ? "bg-aravalli-600"
                  : budgetStatus === "tight"
                  ? "bg-amber-500"
                  : "bg-veto-600"
              }`}
              style={{ width: `${budgetPctUsed}%` }}
            />
          </div>
        </div>

        {/* Interactive Controls + Breakdown Chart Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Plot Size */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Plot Size</span>
                <span className="text-aravalli-700">
                  {formatNumber(plotSqft)} sq ft (~{capex.perimeterRft} rft)
                </span>
              </div>
              <input
                type="range"
                min={20000}
                max={40000}
                step={1000}
                value={plotSqft}
                onChange={(e) => setPlotSqft(Number(e.target.value))}
                className="w-full mewar-slider"
              />
              <div className="flex justify-between text-[10px] text-charcoal-500">
                <span>20,000 sq ft</span>
                <span>UDA min: 26,910</span>
                <span>40,000 sq ft</span>
              </div>
            </div>

            {/* Land Rate */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Land Rate</span>
                <span className="text-aravalli-700">
                  ₹{landRateSqft}/sq ft ({formatLakhs(capex.landCostLakhs, 1)})
                </span>
              </div>
              <input
                type="range"
                min={150}
                max={600}
                step={5}
                value={landRateSqft}
                onChange={(e) => setLandRateSqft(Number(e.target.value))}
                className="w-full mewar-slider"
              />
              <div className="flex justify-between text-[10px] text-charcoal-500">
                <span>₹150 (Flats)</span>
                <span>₹350 Target</span>
                <span>₹600 (Premium)</span>
              </div>
            </div>

            {/* Ownership & Stamp Duty */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="font-semibold text-charcoal">
                Ownership (Feb 2026 F. 4(2)FD/Tax/2026-132)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setOwnership("sole_female")}
                  className={`py-1.5 px-2 rounded-lg font-medium border ${
                    ownership === "sole_female"
                      ? "bg-aravalli-600 text-white border-aravalli-600"
                      : "bg-white text-charcoal-700 border-sandstone-300"
                  }`}
                >
                  Sole Female (7.65%)
                </button>
                <button
                  type="button"
                  onClick={() => setOwnership("male_joint")}
                  className={`py-1.5 px-2 rounded-lg font-medium border ${
                    ownership === "male_joint"
                      ? "bg-aravalli-600 text-white border-aravalli-600"
                      : "bg-white text-charcoal-700 border-sandstone-300"
                  }`}
                >
                  Male/Joint (8.98%)
                </button>
              </div>
              <div className="text-[11px] text-charcoal-500 tabular-nums">
                Stamp Duty + 33% Surcharge + 1% Reg ={" "}
                <strong className="text-charcoal">
                  {formatLakhs(capex.stampDutyLakhs, 2)}
                </strong>
              </div>
            </div>

            {/* Registry Basis */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="font-semibold text-charcoal">Registry Valuation Basis</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRegistryBasis("full_market")}
                  className={`py-1.5 px-2 rounded-lg font-medium border ${
                    registryBasis === "full_market"
                      ? "bg-aravalli-600 text-white border-aravalli-600"
                      : "bg-white text-charcoal-700 border-sandstone-300"
                  }`}
                >
                  Full Market (Sec 54/82)
                </button>
                <button
                  type="button"
                  onClick={() => setRegistryBasis("dlc_split")}
                  className={`py-1.5 px-2 rounded-lg font-medium border ${
                    registryBasis === "dlc_split"
                      ? "bg-veto-600 text-white border-veto-600"
                      : "bg-white text-charcoal-700 border-sandstone-300"
                  }`}
                >
                  DLC Split (Risk!)
                </button>
              </div>
              {registryBasis === "dlc_split" && (
                <div className="text-[11px] text-veto-700 font-medium leading-snug">
                  Warning: Under-declaring deed value forfeits Section 54/82 LTCG reinvestment credit on the undeclared cash portion!
                </div>
              )}
            </div>

            {/* Boundary Wall Type + Barbed Wire Toggle */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-charcoal">
                  Boundary Wall ({capex.perimeterRft} rft) + 2 MS Gates
                </span>
                <span className="font-bold text-aravalli-700 tabular-nums">
                  {formatLakhs(capex.wallAndGatesLakhs, 2)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: "precast", label: "Precast RCC (₹420/rft)" },
                    { id: "hybrid", label: "Hybrid Stone+Precast (₹566/rft)" },
                    { id: "stone", label: "Full Udaipur Stone (₹1,000/rft)" },
                  ] as { id: WallType; label: string }[]
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWallType(w.id)}
                    className={`py-1.5 px-2.5 rounded-lg font-medium border text-left ${
                      wallType === w.id
                        ? "bg-aravalli-600 text-white border-aravalli-600"
                        : "bg-white text-charcoal-700 border-sandstone-300"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBarbedWire}
                  onChange={(e) => setIncludeBarbedWire(e.target.checked)}
                  className="rounded border-sandstone-300 text-aravalli-600"
                />
                <span className="text-[11px] text-charcoal-700">
                  Add Concertina / Barbed Wire + Live Hedge (+₹
                  {wallType === "precast" ? 66 : 77}/rft — separated cleanly, zero double-counting)
                </span>
              </label>
            </div>

            {/* Borewell Depth */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Borewell Depth</span>
                <span className="text-aravalli-700">
                  {borewellDepthFt} ft ({formatLakhs(capex.waterInfraLakhs, 2)} w/ Talai)
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={550}
                step={25}
                value={borewellDepthFt}
                onChange={(e) => setBorewellDepthFt(Number(e.target.value))}
                className="w-full mewar-slider"
              />
            </div>

            {/* Caretaker Room Size */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Caretaker Room</span>
                <span className="text-aravalli-700">
                  {caretakerSqft} sq ft ({formatLakhs(capex.caretakerLakhs, 2)} w/ CCTV)
                </span>
              </div>
              <input
                type="range"
                min={250}
                max={360}
                step={10}
                value={caretakerSqft}
                onChange={(e) => setCaretakerSqft(Number(e.target.value))}
                className="w-full mewar-slider"
              />
            </div>

            {/* Solar Tier */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
              <div className="font-semibold text-charcoal">
                Starter Rooftop Solar + SWH
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "3kw-ongrid", label: "3 kW (₹2.15L)" },
                    { id: "4kw-hybrid", label: "4 kW Hyb (₹3.55L)" },
                    { id: "5kw-hybrid", label: "5 kW Hyb (₹4.70L)" },
                  ] as { id: SolarTier; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSolarTier(s.id)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-medium border ${
                      solarTier === s.id
                        ? "bg-aravalli-600 text-white border-aravalli-600"
                        : "bg-white text-charcoal-700 border-sandstone-300"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cowshed & Biogas Timing + Dedicated Transformer */}
            <div className="rounded-xl bg-aravalli-50/60 border border-aravalli-200 p-3.5 space-y-2">
              <div className="font-semibold text-charcoal">
                Cowshed/Biogas & Transformer
              </div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deferCowshedBiogas}
                  onChange={(e) => setDeferCowshedBiogas(e.target.checked)}
                  className="mt-0.5 rounded border-aravalli-400 text-aravalli-600"
                />
                <span className="text-[11px] text-charcoal-700 leading-snug">
                  <strong>Defer Cowshed + Biogas to Years 3–5</strong> (Default — saves ₹2.37L upfront in Balanced; LPG in Phase 0)
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dedicatedTransformer}
                  onChange={(e) => setDedicatedTransformer(e.target.checked)}
                  className="mt-0.5 rounded border-sandstone-400 text-aravalli-600"
                />
                <span className="text-[11px] text-charcoal-700 leading-snug">
                  Dedicated 25 kVA AVVNL Transformer (+₹1.00L if &gt;200m line)
                </span>
              </label>
            </div>
          </div>

          {/* CAPEX Breakdown Chart & Line-Item Summary */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="rounded-xl bg-sandstone-50/70 border border-sandstone-200 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 mb-3">
                Phase 0 Setup Breakdown ({formatLakhs(capex.totalSetupLakhs, 2)})
              </h3>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={capex.breakdownItems}
                    layout="vertical"
                    margin={{ top: 0, right: 18, left: 6, bottom: 0 }}
                  >
                    <XAxis
                      type="number"
                      tick={{ fontSize: 10, fill: "#47554F" }}
                      unit="L"
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={122}
                      tick={{ fontSize: 10, fill: "#1C2421" }}
                    />
                    <Tooltip
                      formatter={(val: number) => [`₹${val.toFixed(2)}L`, "Phase 0 Cost"]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E6DFD1",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="lakhs"
                      fill="#1F6F5B"
                      radius={[0, 5, 5, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Interactive LTCG Toggle Warning */}
            <div className="rounded-xl bg-amber-50 border border-amber-300/80 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-amber-950 inline-flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-700" />
                  Section 54 / Section 82 LTCG Impact
                </span>
                <button
                  type="button"
                  onClick={() => setShowLtcgModalNote((s) => !s)}
                  className="text-[11px] font-semibold text-amber-800 underline"
                >
                  {showLtcgModalNote ? "Hide Details" : "Show Details"}
                </button>
              </div>
              {showLtcgModalNote && (
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  <strong>Verify with CA:</strong> To claim LTCG exemption on the Cyberzon flat sale under Income-tax Act, 2025 Section 82 (legacy Sec 54), you must declare full sale value on registry, park unspent gains in PSU bank CGAS before the ITR due date, and complete Phase 1 habitable residential construction within 3 years.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Separate Phase 1–2 Build Roadmap Card */}
        <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-aravalli-700" />
              <h3 className="font-serif text-base font-semibold text-charcoal">
                Separate Phase 1–2 Construction Roadmap (Outside ₹1.50 Cr Phase 0 Cap)
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-white border border-sandstone-300 text-xs font-bold text-charcoal tabular-nums">
              Indicative Total: ₹{phase12.total_phase1_2_indicative_lakhs.min}L – ₹
              {(phase12.total_phase1_2_indicative_lakhs.max / 100).toFixed(2)} Cr
              (Typical ₹{phase12.total_phase1_2_indicative_lakhs.typical}L)
            </span>
          </div>
          <p className="text-xs text-charcoal-600">{phase12.separation_note}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {phase12.items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-white border border-sandstone-200 p-3 text-xs space-y-1"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-aravalli-700">
                  {item.phase}
                </div>
                <div className="font-semibold text-charcoal leading-snug">
                  {item.item}
                </div>
                <div className="text-sm font-bold text-charcoal tabular-nums pt-0.5">
                  ₹{item.indicative_budget_lakhs.min}L–₹
                  {item.indicative_budget_lakhs.max}L{" "}
                  <span className="text-[11px] font-normal text-charcoal-500">
                    (typ ₹{item.indicative_budget_lakhs.typical}L)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION C: MONTHLY WHOLE-FARM OPEX VS. INTEGRATED AIRBNB OFFSET */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              C. Monthly Whole-Farm OPEX vs. Integrated Airbnb Offset
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1 max-w-3xl">
              {dataset.airbnbAndOpexModel.scopeClarification}
            </p>
          </div>

          {/* AirROI Transparency Badge */}
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5 text-[11px] text-amber-950 max-w-sm shrink-0">
            <div className="font-semibold flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              AirROI Market Reality (Nov 2026)
            </div>
            <div className="mt-0.5 tabular-nums text-amber-900">
              {airroi.active_listings} listings •{" "}
              <strong>+{airroi.yoy_listing_growth_pct}% YoY supply</strong> •{" "}
              <strong>{airroi.yoy_avg_revenue_change_pct}% YoY avg rev</strong> •
              Market avg ₹{(airroi.avg_annual_gross_revenue_inr / 100000).toFixed(2)}L/yr gross
            </div>
          </div>
        </div>

        {/* Interactive Controls Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Herd Size Tier */}
          <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
            <div className="font-semibold text-charcoal">
              Herd Size (Whole-Farm OPEX Tier)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { key: "zeroCowsYears1To3", label: "0 Cows (Yrs 1–3)" },
                  { key: "lean5Cows", label: "5 Cows (Lean)" },
                  { key: "balanced8Cows", label: "8 Cows (Balanced)" },
                  { key: "full10Cows", label: "10 Cows (Full)" },
                ] as { key: HerdTierKey; label: string }[]
              ).map((h) => (
                <button
                  key={h.key}
                  type="button"
                  onClick={() => setHerdTierKey(h.key)}
                  className={`py-1.5 px-2 rounded-lg font-medium border ${
                    herdTierKey === h.key
                      ? "bg-aravalli-600 text-white border-aravalli-600"
                      : "bg-white text-charcoal-700 border-sandstone-300"
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Archetype Toggle */}
          <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
            <div className="font-semibold text-charcoal">
              Location Archetype (Airbnb Demand)
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setAirbnbArchetype("hill-valley")}
                className={`py-2 px-2.5 rounded-lg font-medium border ${
                  airbnbArchetype === "hill-valley"
                    ? "bg-aravalli-600 text-white border-aravalli-600"
                    : "bg-white text-charcoal-700 border-sandstone-300"
                }`}
              >
                Hill-Valley Scenic
              </button>
              <button
                type="button"
                onClick={() => setAirbnbArchetype("fertile-flat")}
                className={`py-2 px-2.5 rounded-lg font-medium border ${
                  airbnbArchetype === "fertile-flat"
                    ? "bg-terracotta-500 text-white border-terracotta-500"
                    : "bg-white text-charcoal-700 border-sandstone-300"
                }`}
              >
                Fertile-Flat Agri
              </button>
            </div>
          </div>

          {/* Airbnb Scenario */}
          <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-2">
            <div className="font-semibold text-charcoal">
              Airbnb Execution Scenario
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["Conservative", "Base", "Upside"] as AirbnbScenarioKey[]).map(
                (sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setAirbnbScenario(sc)}
                    className={`py-2 px-1.5 rounded-lg font-medium border ${
                      airbnbScenario === sc
                        ? "bg-charcoal text-white border-charcoal"
                        : "bg-white text-charcoal-700 border-sandstone-300"
                    }`}
                  >
                    {sc === "Base" ? "Base (Top-25%)" : sc}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
          <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              Monthly Whole-Farm OPEX
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1">
              {formatInr(activeOpexTier.totalMonthlyInr)}/mo
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              {formatLakhs(activeOpexTier.totalAnnualInr / 100000, 2)}/yr •{" "}
              {activeOpexTier.cows} cows
            </div>
          </div>

          <div className="rounded-xl bg-aravalli-50/70 border border-aravalli-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-aravalli-800 font-medium">
              Net Monthly Airbnb Income
            </div>
            <div className="text-xl sm:text-2xl font-bold text-aravalli-700 mt-1">
              {formatInr(effectiveAirbnbMonthlyInr)}/mo
            </div>
            <div className="text-[11px] text-aravalli-800 mt-0.5">
              {buyerConfig.airbnbEnabled
                ? `${activeAirbnb.blended_occupancy_pct}% occ • ${formatInr(activeAirbnb.blended_adr_inr)} ADR`
                : "Private Residence Only (Airbnb disabled in top bar)"}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-sandstone-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              OPEX Offset Coverage
            </div>
            <div
              className={`text-xl sm:text-2xl font-bold mt-1 ${
                offsetPct >= 100
                  ? "text-aravalli-700"
                  : offsetPct >= 45
                  ? "text-amber-700"
                  : "text-terracotta-600"
              }`}
            >
              {offsetPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              {offsetPct >= 100
                ? "Fully self-funding + surplus!"
                : "Partial OPEX offset"}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              netMonthlyBalance >= 0
                ? "bg-aravalli-600 text-white border-aravalli-700"
                : "bg-terracotta-50 border-terracotta-200 text-charcoal"
            }`}
          >
            <div
              className={`text-[11px] uppercase tracking-wider font-medium ${
                netMonthlyBalance >= 0 ? "text-aravalli-100" : "text-terracotta-700"
              }`}
            >
              {netMonthlyBalance >= 0
                ? "Monthly Net Surplus"
                : "Net Out-of-Pocket"}
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1">
              {netMonthlyBalance >= 0 ? "+" : ""}
              {formatInr(Math.abs(netMonthlyBalance))}/mo
            </div>
            <div
              className={`text-[11px] mt-0.5 ${
                netMonthlyBalance >= 0 ? "text-aravalli-100" : "text-terracotta-700"
              }`}
            >
              {formatLakhs((Math.abs(netMonthlyBalance) * 12) / 100000, 2)}/yr
            </div>
          </div>
        </div>

        {/* Grouped Bar Chart + Execution Caveat */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={opexVsAirbnbChart}
                margin={{ top: 10, right: 16, left: 8, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD1" />
                <XAxis
                  dataKey="tier"
                  tick={{ fontSize: 11, fill: "#1C2421" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#47554F" }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(v: number) => formatInr(v)}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E6DFD1",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="opex"
                  name="Whole-Farm Monthly OPEX"
                  fill="#C26D3A"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="airbnbNet"
                  name={`Airbnb Net (${airbnbArchetype === "hill-valley" ? "Hill-Valley" : "Fertile-Flat"} ${airbnbScenario})`}
                  fill="#1F6F5B"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 space-y-3 text-xs">
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-4 space-y-2">
              <div className="font-semibold text-charcoal flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-aravalli-600" />
                Active Tier Breakdown ({activeOpexTier.label})
              </div>
              <div className="divide-y divide-sandstone-200/70 tabular-nums">
                {Object.entries(activeOpexTier.breakdown).map(([k, val]) => (
                  <div key={k} className="py-1.5 flex justify-between gap-2">
                    <span className="text-charcoal-600 capitalize">
                      {k.replace(/_inr$/, "").replaceAll("_", " ")}
                    </span>
                    <span className="font-semibold text-charcoal">
                      {formatInr(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-[11px] text-amber-900 leading-relaxed">
              <strong>Execution Caveat:</strong> {revenueModel.execution_caveat}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

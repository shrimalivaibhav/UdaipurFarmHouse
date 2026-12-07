"use client";

import React, { useMemo, useState } from "react";
import {
  MapPin,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  Mountain,
  Sprout,
  ArrowUpRight,
  Calculator,
  Scale,
  Award,
  CheckCircle2,
  Filter,
  Sparkles,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import {
  dataset,
  VILLAGES,
  BuyerConfig,
  RankedVillage,
  evaluateVillagesForConfig,
  getEffectiveLandBudgetLakhs,
  formatInr,
  formatLakhs,
  formatNumber,
  formatJurisdictionBadge,
} from "@/lib/dataset";
import type { TabId } from "@/components/DashboardShell";

type ArchetypeFilter = "top5" | "all" | "hill-valley" | "fertile-flat";
type SortOption =
  | "composite"
  | "resale-desc"
  | "schools-desc"
  | "water"
  | "price-asc"
  | "sqft-desc"
  | "legal-desc";

interface OverviewTabProps {
  buyerConfig: BuyerConfig;
  onUpdateConfig: (next: BuyerConfig) => void;
  onViewOnMap: (villageId: string) => void;
  onLoadInCapex: (villageId: string) => void;
  onNavigateTab: (tab: TabId) => void;
}

export default function OverviewTab({
  buyerConfig,
  onUpdateConfig,
  onViewOnMap,
  onLoadInCapex,
  onNavigateTab,
}: OverviewTabProps) {
  const [filter, setFilter] = useState<ArchetypeFilter>("top5");
  const [sortBy, setSortBy] = useState<SortOption>("composite");

  const evaluated = useMemo(
    () => evaluateVillagesForConfig(buyerConfig),
    [buyerConfig]
  );
  const budgetCtx = useMemo(
    () => getEffectiveLandBudgetLakhs(buyerConfig),
    [buyerConfig]
  );

  const top1 = evaluated.ranked[0];
  const hillValleyTop3 = useMemo(
    () => evaluated.hillValleyTop3.map((r) => r.village),
    [evaluated]
  );
  const fertileFlatTop2 = useMemo(
    () => evaluated.fertileFlatTop2.map((r) => r.village),
    [evaluated]
  );

  const filteredVillages = useMemo(() => {
    let list: RankedVillage[] =
      filter === "top5"
        ? [...evaluated.top5]
        : filter === "hill-valley"
        ? evaluated.ranked.filter((r) => r.village.archetype === "hill-valley")
        : filter === "fertile-flat"
        ? evaluated.ranked.filter((r) => r.village.archetype === "fertile-flat")
        : [...evaluated.ranked];

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case "resale-desc":
          return (
            b.village.resaleProfile.resaleScore -
            a.village.resaleProfile.resaleScore
          );
        case "schools-desc":
          return (
            b.village.schoolProfile.schoolScore -
            a.village.schoolProfile.schoolScore
          );
        case "water":
          return b.village.mayJuneStressScore - a.village.mayJuneStressScore;
        case "price-asc":
          return a.village.rateSqftMid - b.village.rateSqftMid;
        case "sqft-desc":
          return (
            (b.achievableSqft ?? b.village.achievableSqftAt105L) -
            (a.achievableSqft ?? a.village.achievableSqftAt105L)
          );
        case "legal-desc":
          return b.village.scores.legalClarity - a.village.scores.legalClarity;
        case "composite":
        default:
          return b.liveScore - a.liveScore;
      }
    });
    return list;
  }, [filter, sortBy, evaluated]);

  const ltcg = dataset.statutoryFramework.ltcgSection54And82Caution as {
    mandatory_disclaimer?: string;
    statute_mapping?: {
      sales_before_2026_04_01?: string;
      sales_on_or_after_2026_04_01?: string;
    };
    key_rules?: {
      section_54b_inapplicable?: string;
      raw_land_only_ineligible?: string;
      construction_deadline_years?: number;
      cgas_deposit_deadline?: string;
    };
  };

  const hvAvgPrice = Math.round(
    VILLAGES.filter((v) => v.archetype === "hill-valley").reduce(
      (s, v) => s + v.rateSqftMid,
      0
    ) / dataset.metadata.rosterSummary.hillValleyCount
  );
  const ffAvgPrice = Math.round(
    VILLAGES.filter((v) => v.archetype === "fertile-flat").reduce(
      (s, v) => s + v.rateSqftMid,
      0
    ) / dataset.metadata.rosterSummary.fertileFlatCount
  );
  const hvAvgWater = Math.round(
    VILLAGES.filter((v) => v.archetype === "hill-valley").reduce(
      (s, v) => s + v.mayJuneStressScore,
      0
    ) / dataset.metadata.rosterSummary.hillValleyCount
  );
  const ffAvgWater = Math.round(
    VILLAGES.filter((v) => v.archetype === "fertile-flat").reduce(
      (s, v) => s + v.mayJuneStressScore,
      0
    ) / dataset.metadata.rosterSummary.fertileFlatCount
  );

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-white via-sandstone-50 to-aravalli-50/40 border border-sandstone-200 p-6 sm:p-8 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aravalli-50 border border-aravalli-200 text-aravalli-800 text-xs font-medium">
              <Award className="w-3.5 h-3.5" />
              <span>Decision-Grade Mewar Land Selection • 2025–2026 Verified</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-charcoal tracking-tight leading-tight">
              Udaipur Farmhouse Acquisition Intelligence
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
              Evaluating{" "}
              <strong className="text-charcoal font-semibold">
                {dataset.metadata.rosterSummary.totalVillages} clean villages
              </strong>{" "}
              (15–30 km from Surajpole) after hard-vetoing{" "}
              <strong className="text-veto-700 font-semibold">
                {dataset.metadata.rosterSummary.vetoedOrExcludedCount} industrial, mining, ESZ & lake-catchment pockets
              </strong>
              . Configured for{" "}
              <strong className="text-charcoal font-semibold tabular-nums">
                {buyerConfig.budgetUnlimited
                  ? "No Budget Limit (Pure Non-Monetary Ranking)"
                  : `₹${(buyerConfig.totalBudgetLakhs / 100).toFixed(2)} Cr all-in Phase 0 budget`}
              </strong>{" "}
              ({formatNumber(buyerConfig.targetSqft)} sq ft target plot,{" "}
              {buyerConfig.cowsCount === 0
                ? "deferred Years 3–5 cowshed"
                : `${buyerConfig.cowsCount}-cow shed`}
              ,{" "}
              {buyerConfig.airbnbEnabled
                ? "integrated 2-key Airbnb wing"
                : "private residence only"}
              ).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  ...buyerConfig,
                  budgetUnlimited: !buyerConfig.budgetUnlimited,
                })
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm border ${
                buyerConfig.budgetUnlimited
                  ? "bg-charcoal text-white border-charcoal hover:bg-charcoal-800"
                  : "bg-aravalli-50 text-aravalli-800 border-aravalli-300 hover:bg-aravalli-100"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              {buyerConfig.budgetUnlimited
                ? "Switch Back to ₹ Budget Cap"
                : "View Non-Monetary (No Budget Limit)"}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("candidate-plots")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-aravalli-600 hover:bg-aravalli-700 text-white text-sm font-medium transition-colors shadow-sm"
            >
              <MapPin className="w-4 h-4" />
              12 Candidate Plots
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("map")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-sandstone-100 text-charcoal border border-sandstone-300 text-sm font-medium transition-colors"
            >
              <MapPin className="w-4 h-4 text-aravalli-600" />
              Corridor Map
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("financials")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-sandstone-100 text-charcoal border border-sandstone-300 text-sm font-medium transition-colors"
            >
              <Calculator className="w-4 h-4 text-aravalli-600" />
              CAPEX Simulator
            </button>
          </div>
        </div>

        {/* 5-KPI Executive Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mt-6 pt-6 border-t border-sandstone-200/80">
          <div className="bg-white rounded-xl p-4 border border-sandstone-200 shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              {buyerConfig.budgetUnlimited ? "Budget Mode" : "All-In Phase 0 Cap"}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1 tabular-nums">
              {buyerConfig.budgetUnlimited
                ? "Unlimited"
                : `₹${(buyerConfig.totalBudgetLakhs / 100).toFixed(2)} Cr`}
            </div>
            <div className="text-xs text-charcoal-500 mt-0.5 tabular-nums">
              {buyerConfig.budgetUnlimited
                ? "Budget weight = 0% (Non-Monetary)"
                : `₹${(budgetCtx.targetLandLakhs / 100).toFixed(2)} Cr land + ${formatLakhs(budgetCtx.setupReserveLakhs)} setup`}
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-sandstone-200 shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              Verified Roster
            </div>
            <div className="text-xl sm:text-2xl font-bold text-aravalli-700 mt-1 tabular-nums">
              {dataset.metadata.rosterSummary.totalVillages} Villages
            </div>
            <div className="text-xs text-charcoal-500 mt-0.5 tabular-nums">
              {dataset.metadata.rosterSummary.hillValleyCount} Hill-Valley •{" "}
              {dataset.metadata.rosterSummary.fertileFlatCount} Fertile-Flat
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-veto-100 shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-veto-700 font-medium">
              Vetoed / Excluded
            </div>
            <div className="text-xl sm:text-2xl font-bold text-veto-600 mt-1 tabular-nums">
              {dataset.metadata.rosterSummary.vetoedOrExcludedCount} Pockets
            </div>
            <div className="text-xs text-charcoal-500 mt-0.5">
              7 Red GIS exclusion polygons
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-aravalli-200 shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-aravalli-700 font-medium">
              #1 Overall Pick
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1 tabular-nums">
              {top1.village.name.split(" (")[0]}{" "}
              <span className="text-aravalli-600">{top1.liveScore.toFixed(1)}</span>
            </div>
            <div className="text-xs text-charcoal-500 mt-0.5 tabular-nums">
              {top1.village.corridor.split(" ")[0]} • ₹{top1.village.rateSqftMid}/sq ft
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-sandstone-200 shadow-sm col-span-2 md:col-span-1">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              {buyerConfig.cowsCount === 0 ? "Balanced Phase 0" : "Phase 0 + Cowshed"}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1 tabular-nums">
              {formatLakhs(budgetCtx.setupReserveLakhs)}
            </div>
            <div className="text-xs text-aravalli-700 font-medium mt-0.5">
              {buyerConfig.cowsCount === 0
                ? "Deferred Yrs 3–5 cowshed (-₹2.37L)"
                : `${buyerConfig.cowsCount}-cow shed + biogas included`}
            </div>
          </div>
        </div>
      </section>

      {/* Non-Monetary Insights Callout (shown when No Budget Limit is active) */}
      {buyerConfig.budgetUnlimited && (
        <section className="rounded-2xl bg-aravalli-50/80 border border-aravalli-300 p-5 shadow-sm space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-aravalli-700" />
              <h3 className="font-serif text-base font-semibold text-aravalli-950">
                Money-No-Object Mode Active — Pure Non-Monetary Quality Ranking (Budget Weight = 0%)
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-aravalli-200 text-[11px] font-semibold text-aravalli-800 tabular-nums">
              Weights: Water {evaluated.weights.waterSecurity}% • Legal {evaluated.weights.legalClarity}% • Resale {evaluated.weights.resaleLiquidity}% • Schools {evaluated.weights.schoolAccess}% • Livability {evaluated.weights.livabilityConnectivity}% • Scenic {evaluated.weights.airbnbScenicAppeal}% • Soil {evaluated.weights.soilFarmingSuitability}%
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-aravalli-950 leading-relaxed">
            <div className="bg-white/90 rounded-xl p-3 border border-aravalli-200">
              <strong className="text-aravalli-800">Biggest Winners Without a Budget Cap:</strong>{" "}
              <strong>Delwara (#1)</strong> and <strong>Iswal (#2)</strong> stay on top.{" "}
              <strong>Nagda–Bagela surges +7 spots (#10 → #3)</strong> on 91 School Access + Bagela Lake views once ₹440/sq ft no longer blocks UDA&apos;s 26,910 sq ft threshold;{" "}
              <strong>Kailashpuri jumps +7 (#14 → #7)</strong> and <strong>Kaya jumps +5 (#15 → #10)</strong>.
            </div>
            <div className="bg-white/90 rounded-xl p-3 border border-aravalli-200">
              <strong className="text-aravalli-800">Budget-Only Excluded Pocket Unlocked:</strong>{" "}
              <strong>Chirwa Outer Valley (NH-58, ~16–19 km, ₹550/sq ft)</strong> was excluded solely because ₹1.15 Cr could not buy 26,910 sq ft. At ₹2.0–2.5+ Cr it becomes viable — <em>still requiring a written UDA TP letter, above Purohiton Ka Talab HFL, and a lined talai for OE Bargaon</em>.
            </div>
            <div className="bg-white/90 rounded-xl p-3 border border-veto-200">
              <strong className="text-veto-700">What Unlimited Money STILL Cannot Buy:</strong>{" "}
              <strong>Sajjangarh ESZ</strong> (Sept 2026 HC demolition orders even on pre-2017 pattas),{" "}
              <strong>Fateh Sagar / Pichola / Badi / Madar Green Zone-1</strong>,{" "}
              <strong>Section 42 SC/ST khatedari land</strong> (void ab initio), and toxic plumes (<strong>Debari, Madri, Sakroda, Umarda, Tidi</strong>) remain strictly off-limits.
            </div>
          </div>
        </section>
      )}

      {/* Prominent Section 54 / Income-tax Act 2025 Section 82 LTCG Caution Banner */}
      <section className="rounded-xl bg-amber-50/90 border border-amber-300/80 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-amber-950">
                Cyberzon Flat Sale LTCG Caution — Section 54 / Income-tax Act, 2025 Section 82
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-200/80 text-amber-950 uppercase tracking-wide">
                Verify with CA
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-amber-900 leading-relaxed">
              <strong>Raw land alone gives ZERO LTCG exemption</strong> (and{" "}
              <strong>Section 54B does not apply</strong> when selling a residential flat).
              Under{" "}
              <span className="font-medium">
                {ltcg.statute_mapping?.sales_on_or_after_2026_04_01 ??
                  "Section 82, Income-tax Act, 2025"}
              </span>{" "}
              (or legacy Section 54 for sales before 1 Apr 2026), you must{" "}
              <strong>
                complete a habitable residential house within{" "}
                {ltcg.key_rules?.construction_deadline_years ?? 3} years
              </strong>{" "}
              of flat sale, declare full market value on the registry deed, and park unspent LTCG in a PSU bank{" "}
              <strong>Capital Gains Account Scheme (CGAS)</strong> before the ITR due date (31 July).
            </p>
          </div>
        </div>
      </section>

      {/* Filter Pills + Sort Controls */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal-500 mr-1">
              <Filter className="w-3.5 h-3.5" />
              View:
            </span>
            {(
              [
                {
                  id: "top5",
                  label: buyerConfig.budgetUnlimited
                    ? "Top-5 Non-Monetary Picks"
                    : "Top-5 Overall Picks",
                },
                { id: "all", label: `All ${VILLAGES.length} Verified` },
                {
                  id: "hill-valley",
                  label: `Archetype A: Hill-Valley (${dataset.metadata.rosterSummary.hillValleyCount})`,
                },
                {
                  id: "fertile-flat",
                  label: `Archetype B: Fertile-Flat (${dataset.metadata.rosterSummary.fertileFlatCount})`,
                },
              ] as { id: ArchetypeFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  filter === pill.id
                    ? "bg-charcoal text-white border-charcoal shadow-sm"
                    : "bg-white text-charcoal-600 border-sandstone-300 hover:bg-sandstone-100"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="overview-sort" className="text-charcoal-500 font-medium">
              Sort by:
            </label>
            <select
              id="overview-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-sandstone-300 bg-white px-3 py-1.5 text-xs font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-aravalli-500"
            >
              <option value="composite">
                {buyerConfig.budgetUnlimited
                  ? "Non-Monetary Score (High → Low)"
                  : "Live 8-Factor Score (High → Low)"}
              </option>
              <option value="resale-desc">Resalability &amp; Exit Liquidity (High → Low)</option>
              <option value="schools-desc">Udaipur School Nearness (High → Low)</option>
              <option value="water">May–June Water Score (High → Low)</option>
              <option value="price-asc">Land Rate ₹/sq ft (Low → High)</option>
              <option value="sqft-desc">Achievable Plot Sq Ft</option>
              <option value="legal-desc">Legal &amp; Title Clarity</option>
            </select>
          </div>
        </div>

        {/* Showcase Village Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVillages.map((item) => {
            const v = item.village;
            const jBadge = formatJurisdictionBadge(v.jurisdictionType);
            const isHillValley = v.archetype === "hill-valley";
            const topRedFlag = v.keyRedFlags[0] ?? v.legalVerdict;
            const liveArchetypeRank = item.liveArchetypeRank ?? v.archetypeRank;
            const estLandLakhs =
              item.estimatedLandCostLakhs ??
              Number(((buyerConfig.targetSqft * v.rateSqftMid) / 100_000).toFixed(1));
            const achievableSqft = item.achievableSqft ?? v.achievableSqftAt105L;

            return (
              <article
                key={v.id}
                className={`group rounded-2xl bg-white border transition-all duration-200 hover:shadow-elevated flex flex-col justify-between ${
                  item.liveRank <= 5
                    ? "border-aravalli-200 ring-1 ring-aravalli-100/80"
                    : "border-sandstone-200"
                }`}
              >
                <div className="p-5 space-y-4">
                  {/* Top Row: Rank + Name + Composite Score */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                            item.liveRank <= 5
                              ? "bg-aravalli-600 text-white"
                              : "bg-sandstone-200 text-charcoal-700"
                          }`}
                        >
                          #{item.liveRank} Overall
                        </span>
                        {item.rankDelta !== 0 && (
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                              item.rankDelta > 0
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {item.rankDelta > 0 ? `↑+${item.rankDelta}` : `↓${item.rankDelta}`}
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                            isHillValley
                              ? "bg-aravalli-50 text-aravalli-800 border border-aravalli-200"
                              : "bg-terracotta-50 text-terracotta-700 border border-terracotta-200"
                          }`}
                        >
                          {isHillValley ? (
                            <Mountain className="w-3 h-3" />
                          ) : (
                            <Sprout className="w-3 h-3" />
                          )}
                          {isHillValley ? "Hill-Valley" : "Fertile-Flat"} #{liveArchetypeRank}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-charcoal leading-snug pt-0.5">
                        {v.name}
                      </h3>
                      <p className="text-xs text-charcoal-500">
                        {v.corridor} • {v.tehsil}, {v.district} •{" "}
                        <span className="tabular-nums">{v.roadKm} km road</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0 bg-sandstone-50 border border-sandstone-200 rounded-xl px-3 py-2">
                      <div className="text-[10px] uppercase tracking-wider text-charcoal-500 font-medium">
                        {buyerConfig.budgetUnlimited ? "Quality" : "Score"}
                      </div>
                      <div className="text-xl font-bold text-aravalli-700 tabular-nums leading-tight">
                        {item.liveScore.toFixed(1)}
                      </div>
                    </div>
                  </div>

                  {/* Summary Takeaway */}
                  <p className="text-xs text-charcoal-600 leading-relaxed">
                    {v.summaryTakeaway}
                  </p>

                  {/* Pricing & Bigha Normalization Grid */}
                  <div className="grid grid-cols-2 gap-2.5 bg-sandstone-50/90 rounded-xl p-3 border border-sandstone-200/70">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                        Mid Rate (Range)
                      </div>
                      <div className="text-sm font-bold text-charcoal tabular-nums">
                        ₹{v.rateSqftMid}/sq ft
                      </div>
                      <div className="text-[11px] text-charcoal-500 tabular-nums">
                        ₹{v.rateSqftLow}–₹{v.rateSqftHigh}/sq ft
                      </div>
                    </div>
                    <div>
                      {buyerConfig.budgetUnlimited ? (
                        <>
                          <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                            Est. Land ({formatNumber(buyerConfig.targetSqft)} sf)
                          </div>
                          <div className="text-sm font-bold text-aravalli-700 tabular-nums">
                            {estLandLakhs >= 100
                              ? `₹${(estLandLakhs / 100).toFixed(2)} Cr`
                              : formatLakhs(estLandLakhs, 1)}
                          </div>
                          <div className="text-[11px] text-charcoal-500 tabular-nums">
                            {(buyerConfig.targetSqft / 43560).toFixed(2)} acres target
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                            Achievable @ ₹{(budgetCtx.targetLandLakhs / 100).toFixed(2)} Cr
                          </div>
                          <div
                            className={`text-sm font-bold tabular-nums ${
                              item.fitsTargetPlot ? "text-aravalli-700" : "text-amber-700"
                            }`}
                          >
                            {formatNumber(achievableSqft)} sq ft
                          </div>
                          <div className="text-[11px] text-charcoal-500 tabular-nums">
                            {(achievableSqft / 43560).toFixed(2)} acres{" "}
                            {item.fitsTargetPlot ? "• Fits target" : "• Below target"}
                          </div>
                        </>
                      )}
                    </div>
                    <div className="pt-1.5 border-t border-sandstone-200/70">
                      <div className="text-[10px] text-charcoal-500">
                        Kachcha Bigha (17,424)
                      </div>
                      <div className="text-xs font-semibold text-charcoal tabular-nums">
                        {formatLakhs(v.ratesNormalized.kachchaBigha.mid / 100000, 1)}
                      </div>
                    </div>
                    <div className="pt-1.5 border-t border-sandstone-200/70">
                      <div className="text-[10px] text-charcoal-500">
                        Pucca Bigha (27,225)
                      </div>
                      <div className="text-xs font-semibold text-charcoal tabular-nums">
                        {formatLakhs(v.ratesNormalized.puccaBigha.mid / 100000, 1)}
                      </div>
                    </div>
                  </div>

                  {/* Water Stress & Authority Badges */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-charcoal-600 font-medium">
                        <Droplets className="w-3.5 h-3.5 text-sky-600" />
                        Water (May–Jun / 12-Mo)
                      </span>
                      <span className="font-semibold tabular-nums text-charcoal">
                        {v.mayJuneStressScore} / {v.twelveMonthWaterScore}
                        <span
                          className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            v.cgwbStatus2025 === "Critical"
                              ? "bg-aravalli-50 text-aravalli-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {v.cgwbStatus2025}
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-sandstone-200 rounded-full overflow-hidden flex">
                      <div
                        className={`h-full rounded-full ${
                          v.mayJuneStressScore >= 72
                            ? "bg-aravalli-600"
                            : v.mayJuneStressScore >= 64
                            ? "bg-amber-500"
                            : "bg-terracotta-500"
                        }`}
                        style={{ width: `${v.mayJuneStressScore}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                          jBadge.tone === "sage"
                            ? "bg-aravalli-50 text-aravalli-800 border-aravalli-200"
                            : jBadge.tone === "amber"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-terracotta-50 text-terracotta-700 border-terracotta-200"
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        {jBadge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                        <TrendingUp className="w-3 h-3" />
                        Resale {v.resaleProfile.resaleScore} ({v.resaleProfile.estimatedExitMonths})
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200 tabular-nums">
                        <GraduationCap className="w-3 h-3" />
                        Schools {v.schoolProfile.schoolScore} (~{v.schoolProfile.nearestSchoolDriveMin}m)
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-sandstone-100 text-charcoal-700 tabular-nums">
                        Airbnb Base: {formatInr(v.airbnbBaseMonthlyNetInr)}/mo
                      </span>
                    </div>
                  </div>

                  {/* Key Condition / Red Flag */}
                  <div className="rounded-lg bg-terracotta-50/70 border border-terracotta-200/70 px-3 py-2 text-[11px] text-terracotta-700 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-terracotta-600" />
                    <span className="leading-snug">{topRedFlag}</span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3 bg-sandstone-50/70 border-t border-sandstone-200/70 rounded-b-2xl flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onViewOnMap(v.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-aravalli-700 hover:text-aravalli-800 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    View on Map
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadInCapex(v.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-charcoal-600 hover:text-charcoal transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Simulate CAPEX
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Archetype A vs Archetype B Strategic Comparison Callout */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-6 shadow-card">
        <div className="mb-4">
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-charcoal">
            Archetype A vs. Archetype B — Strategic Trade-Off Matrix
          </h3>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Compare Mewar&apos;s scenic Aravalli hill-valleys against deeper water-rich fertile agricultural flats before scheduling field visits.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Archetype A */}
          <div className="rounded-xl bg-aravalli-50/50 border border-aravalli-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-aravalli-600 text-white flex items-center justify-center">
                  <Mountain className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-charcoal">
                    Archetype A: Aravalli Hill-Valley ({dataset.metadata.rosterSummary.hillValleyCount} Villages)
                  </h4>
                  <p className="text-[11px] text-aravalli-800">
                    Top-3: {hillValleyTop3.map((v) => v.name).join(" • ")}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-aravalli-700 bg-white px-2.5 py-1 rounded-full border border-aravalli-200 tabular-nums">
                Avg ₹{hvAvgPrice}/sq ft
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-charcoal-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-aravalli-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Airbnb Powerhouse:</strong> Base Net{" "}
                  <span className="tabular-nums font-semibold">₹36,589/mo</span>{" "}
                  (114.3% OPEX self-funding at 0 cows in Years 1–3; 47.8% offset at 8 cows).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-aravalli-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Lifestyle & Appreciation:</strong> 270° ridge views, 4-lane NH-58/NH-27/NH-48 access, 10–15% 5-yr CAGR, strong resale liquidity.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Watch-outs:</strong> Avg May–Jun water{" "}
                  <span className="tabular-nums font-semibold">{hvAvgWater}/100</span> —
                  mandatory valley-floor siting, VES survey & 13×11m HDPE <em>talai</em>; check Section 42 in South/SW & UDA TP zone in Iswal/Nagda.
                </span>
              </li>
            </ul>
          </div>

          {/* Archetype B */}
          <div className="rounded-xl bg-terracotta-50/50 border border-terracotta-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-terracotta-500 text-white flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-charcoal">
                    Archetype B: Water-Rich Fertile-Flat ({dataset.metadata.rosterSummary.fertileFlatCount} Villages)
                  </h4>
                  <p className="text-[11px] text-terracotta-700">
                    Top-2: {fertileFlatTop2.map((v) => v.name.split(" (")[0]).join(" • ")}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-terracotta-700 bg-white px-2.5 py-1 rounded-full border border-terracotta-200 tabular-nums">
                Avg ₹{ffAvgPrice}/sq ft
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-charcoal-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-terracotta-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Maximum Acreage & Farming Soil:</strong> ₹1.05 Cr buys{" "}
                  <span className="tabular-nums font-semibold">42,000–48,800 sq ft</span>{" "}
                  (&gt;1 acre!) of deep 2–4 m alluvial/clay-loam soil for orchards & fodder.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-terracotta-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Clean Rural GP & Water Depth:</strong> Avg May–Jun water{" "}
                  <span className="tabular-nums font-semibold">{ffAvgWater}/100</span>{" "}
                  (Karanpur #1 water at 79/83 near Vallabhnagar Dam); clean General/OBC titles.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Watch-outs:</strong> Lower Airbnb Base Net (
                  <span className="tabular-nums font-semibold">₹11,099/mo</span>, flat plains),
                  plus mandatory on-site RWY 26 evening jet-noise test in Karanpur (6.59 km ENE) & Bhatewar.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

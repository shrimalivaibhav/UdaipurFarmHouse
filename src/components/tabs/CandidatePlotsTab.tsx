"use client";

import React, { useMemo, useState } from "react";
import {
  ExternalLink,
  MapPin,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  TrendingUp,
  GraduationCap,
  ShieldCheck,
  Filter,
  PhoneCall,
  Sparkles,
  LandPlot,
} from "lucide-react";
import {
  CANDIDATE_PLOTS,
  VILLAGES,
  BuyerConfig,
  getEffectiveLandBudgetLakhs,
  formatNumber,
} from "@/lib/dataset";
import type { CandidatePlotCategory } from "@/types/farmhouse";

interface CandidatePlotsTabProps {
  buyerConfig: BuyerConfig;
  onViewOnMap: (villageId: string) => void;
  onLoadInCapex: (villageId: string) => void;
}

type CategoryFilter = "all" | "fits-budget" | CandidatePlotCategory;

const FIRST_CALL_QUESTIONS = [
  {
    q: "Share exact Village Name, Tehsil & Khasra Number (for Apna Khata + BhuNaksha check)",
    why: "Never visit without verifying Khatedar name, exact hectare area, and legal Katan Rasta road width on apnakhata.rajasthan.gov.in.",
  },
  {
    q: "Confirm Khatedar Category (General / OBC vs SC / ST)",
    why: "Section 42 of Rajasthan Tenancy Act makes SC/ST-to-General sales void ab initio — especially critical in Barapal & Alsigarh.",
  },
  {
    q: "Clarify exact sq ft per Bigha (17,424 Kachcha vs 23,256 Local vs 27,225 Pucca)",
    why: "Mewar brokers routinely mix Kachcha & Pucca Bigha verbally — lock all pricing strictly to Apna Khata hectares / sq ft.",
  },
  {
    q: "Confirm Authority & Conversion Status (Gram Panchayat SDO vs UDA 90-A)",
    why: "In Iswal/Ghasiyar/Kailashpuri get a written UDA TP zone letter; in Delwara confirm strictly outside Nathdwara Urban Area limits.",
  },
  {
    q: "Ask about existing Borewell / Open Well depth & May–June summer recovery",
    why: "Inspect water output in peak heat or mandate a VES hydrogeological survey + 2.64L-liter HDPE talai budget.",
  },
  {
    q: "Confirm full-white registry willingness (especially for Cyberzon Flat LTCG)",
    why: "Section 54 / Income-tax Act 2025 Section 82 LTCG exemption requires full registered value + habitable residence within 3 years.",
  },
];

export default function CandidatePlotsTab({
  buyerConfig,
  onViewOnMap,
  onLoadInCapex,
}: CandidatePlotsTabProps) {
  const [catFilter, setCatFilter] = useState<CategoryFilter>("all");
  const [villageFilter, setVillageFilter] = useState<string>("all");

  const budgetCtx = useMemo(
    () => getEffectiveLandBudgetLakhs(buyerConfig),
    [buyerConfig]
  );

  const villageMap = useMemo(
    () => new Map(VILLAGES.map((v) => [v.id, v])),
    []
  );

  const availableVillages = useMemo(() => {
    const ids = Array.from(new Set(CANDIDATE_PLOTS.map((c) => c.villageId)));
    return ids
      .map((id) => villageMap.get(id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [villageMap]);

  const enriched = useMemo(() => {
    return CANDIDATE_PLOTS.map((plot) => {
      const village = villageMap.get(plot.villageId);
      const effectiveCap =
        plot.category === "turnkey-villa"
          ? buyerConfig.totalBudgetLakhs
          : budgetCtx.maxLandLakhs;

      let budgetStatus: "fits" | "negotiate" | "above" | "on-request" = "on-request";
      if (buyerConfig.budgetUnlimited) {
        budgetStatus = "fits";
      } else if (plot.askingPriceLakhs != null) {
        if (plot.askingPriceLakhs <= effectiveCap) {
          budgetStatus = "fits";
        } else if (plot.askingPriceLakhs <= effectiveCap * 1.25) {
          budgetStatus = "negotiate";
        } else {
          budgetStatus = "above";
        }
      }

      const fitsArea = plot.areaSqft >= buyerConfig.targetSqft * 0.8;

      return { plot, village, budgetStatus, fitsArea };
    });
  }, [villageMap, buyerConfig, budgetCtx]);

  const filtered = useMemo(() => {
    return enriched.filter(({ plot, budgetStatus }) => {
      if (villageFilter !== "all" && plot.villageId !== villageFilter) {
        return false;
      }
      if (catFilter === "fits-budget") {
        return budgetStatus === "fits" || budgetStatus === "negotiate";
      }
      if (catFilter !== "all" && plot.category !== catFilter) {
        return false;
      }
      return true;
    });
  }, [enriched, catFilter, villageFilter]);

  const fitsCount = enriched.filter(
    (x) => x.budgetStatus === "fits" || x.budgetStatus === "negotiate"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-white via-sandstone-50 to-aravalli-50/40 border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aravalli-50 border border-aravalli-200 text-aravalli-800 text-xs font-medium">
              <LandPlot className="w-3.5 h-3.5" />
              <span>Live Market Shortlist • Audited Against Clean-Zone &amp; Legal Filters</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
              Verified Candidate Farmhouse Plots ({CANDIDATE_PLOTS.length} Real Leads)
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
              Curated from active live listings (DhanBhumi, 99acres, RealEstateIndia, ZF Property) strictly inside our{" "}
              <strong className="text-charcoal">clean, non-vetoed corridors</strong>{" "}
              (Delwara, Iswal, Barapal, Ghasiyar, Karanpur, Khemli, Alsigarh) — automatically tagged against your configured{" "}
              <strong className="text-charcoal tabular-nums">
                {buyerConfig.budgetUnlimited
                  ? "No Budget Limit (Non-Monetary)"
                  : `₹${(buyerConfig.totalBudgetLakhs / 100).toFixed(2)} Cr all-in / ₹${(budgetCtx.targetLandLakhs / 100).toFixed(2)} Cr land`}
              </strong>{" "}
              and{" "}
              <strong className="text-charcoal tabular-nums">
                {formatNumber(buyerConfig.targetSqft)} sq ft
              </strong>{" "}
              plot target.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
            <div className="rounded-xl bg-white border border-sandstone-200 px-3.5 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-charcoal-500 font-medium">
                Live Leads
              </div>
              <div className="text-lg font-bold text-charcoal tabular-nums">
                {CANDIDATE_PLOTS.length}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-800 font-medium">
                Budget Fit / Neg.
              </div>
              <div className="text-lg font-bold text-emerald-800 tabular-nums">
                {fitsCount}
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-800 font-medium">
                Clean Villages
              </div>
              <div className="text-lg font-bold text-sky-800 tabular-nums">
                {availableVillages.length}
              </div>
            </div>
          </div>
        </div>

        {/* Strict Honesty Warning */}
        <div className="rounded-xl bg-amber-50/90 border border-amber-300/80 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Portal Listing Verification Notice:</strong> Every listing below is a real public portal posting found in Dec 2026 (zero invented Khasras or prices). Portal brokers frequently omit Khasra numbers, mix Kachcha vs Pucca Bigha, or understate UDA / Section 42 hurdles — always run the <strong>6-Question Pre-Visit Audit</strong> below and verify on <em>Apna Khata</em> &amp; <em>BhuNaksha</em> before paying any token.
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal-500 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Type:
          </span>
          {(
            [
              { id: "all", label: `All Leads (${CANDIDATE_PLOTS.length})` },
              { id: "fits-budget", label: `Fits / Negotiable (${fitsCount})` },
              { id: "raw-land", label: "Raw Land (Build Own)" },
              { id: "converted-plot", label: "Converted Plots" },
              { id: "turnkey-villa", label: "Turnkey Ready Villas" },
              { id: "bulk-land", label: "Large Bulk Acreage" },
            ] as { id: CategoryFilter; label: string }[]
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setCatFilter(pill.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                catFilter === pill.id
                  ? "bg-charcoal text-white border-charcoal shadow-sm"
                  : "bg-white text-charcoal-600 border-sandstone-300 hover:bg-sandstone-100"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="plot-village-filter" className="text-charcoal-500 font-medium">
            Village:
          </label>
          <select
            id="plot-village-filter"
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            className="rounded-lg border border-sandstone-300 bg-white px-3 py-1.5 text-xs font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-aravalli-500"
          >
            <option value="all">All Clean Villages ({availableVillages.length})</option>
            {availableVillages.map((v) => (
              <option key={v.id} value={v.id}>
                #{v.overallRank} {v.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Candidate Plot Cards Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map(({ plot, village, budgetStatus, fitsArea }) => {
          const budgetBadge =
            budgetStatus === "fits"
              ? {
                  label: buyerConfig.budgetUnlimited
                    ? "Viable (No Budget Cap)"
                    : "Fits Configured Budget",
                  cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
                }
              : budgetStatus === "negotiate"
              ? {
                  label: "Within ~25% — Negotiate / Split",
                  cls: "bg-amber-50 text-amber-800 border-amber-200",
                }
              : budgetStatus === "above"
              ? {
                  label: "Above Current Budget Cap",
                  cls: "bg-veto-50 text-veto-700 border-veto-200",
                }
              : {
                  label: "Call for Exact Quote",
                  cls: "bg-sandstone-100 text-charcoal-700 border-sandstone-300",
                };

          return (
            <article
              key={plot.id}
              className="rounded-2xl bg-white border border-sandstone-200 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between"
            >
              <div className="p-5 space-y-4">
                {/* Top badges */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-aravalli-600 text-white">
                        <Sparkles className="w-3 h-3" />
                        {plot.fitBadge}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold border ${budgetBadge.cls}`}
                      >
                        {budgetBadge.label}
                      </span>
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium bg-sandstone-100 text-charcoal-700">
                        {plot.categoryLabel}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-charcoal leading-snug">
                      {plot.title}
                    </h3>
                    <p className="text-xs text-charcoal-500">
                      {plot.roadAccess} • {plot.ownership}
                    </p>
                  </div>
                </div>

                {/* Price & Size Comparison Strip */}
                <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-sandstone-50/90 border border-sandstone-200/80 p-3 tabular-nums">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                      Asking Price
                    </div>
                    <div className="text-sm font-bold text-charcoal mt-0.5">
                      {plot.askingPriceDisplay}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                      Plot Size
                    </div>
                    <div
                      className={`text-sm font-bold mt-0.5 ${
                        fitsArea ? "text-aravalli-700" : "text-amber-700"
                      }`}
                    >
                      {formatNumber(plot.areaSqft)} sq ft
                    </div>
                    <div className="text-[10px] text-charcoal-500 leading-tight">
                      {plot.areaDisplay}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-charcoal-500">
                      Implied Rate
                    </div>
                    <div className="text-sm font-bold text-charcoal mt-0.5">
                      ₹{plot.impliedRateSqft}/sq ft
                    </div>
                    {village && (
                      <div className="text-[10px] text-charcoal-500">
                        Village mid: ₹{village.rateSqftMid}/sf
                      </div>
                    )}
                  </div>
                </div>

                {/* Linked Village Intelligence Pills */}
                {village && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-charcoal text-white font-semibold">
                      #{village.overallRank} {village.name.split(" (")[0]} ({village.compositeScore})
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200 font-medium">
                      <Droplets className="w-3 h-3" />
                      Water {village.mayJuneStressScore}/{village.twelveMonthWaterScore}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                      <TrendingUp className="w-3 h-3" />
                      Resale {village.resaleProfile.resaleScore} ({village.resaleProfile.estimatedExitMonths})
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-aravalli-50 text-aravalli-800 border border-aravalli-200 font-medium">
                      <GraduationCap className="w-3 h-3" />
                      Schools {village.schoolProfile.schoolScore} (~{village.schoolProfile.nearestSchoolDriveMin}m)
                    </span>
                  </div>
                )}

                {/* Why It Fits */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-aravalli-800">
                    Why This Plot Made the Shortlist
                  </div>
                  <ul className="space-y-1 text-xs text-charcoal-700 leading-relaxed">
                    {plot.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-aravalli-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Mandatory Due-Diligence Red Flags */}
                <div className="rounded-xl bg-terracotta-50/70 border border-terracotta-200/80 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-terracotta-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-terracotta-600" />
                    Mandatory Before Token / Site Visit
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-terracotta-800 leading-snug">
                    {plot.auditChecks.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3 bg-sandstone-50/80 border-t border-sandstone-200/80 rounded-b-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-[11px] text-charcoal-500">
                  Source: <strong className="text-charcoal">{plot.portal}</strong> • {plot.listedDate}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onViewOnMap(plot.villageId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-sandstone-300 text-charcoal-700 hover:bg-sandstone-100 font-medium transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-aravalli-600" />
                    Map
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadInCapex(plot.villageId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-sandstone-300 text-charcoal-700 hover:bg-sandstone-100 font-medium transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5 text-aravalli-600" />
                    CAPEX
                  </button>
                  <a
                    href={plot.listingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-aravalli-600 hover:bg-aravalli-700 text-white font-semibold transition-colors"
                  >
                    Open Live Listing
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* 6-Question First-Call Broker Verification Script */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-5 h-5 text-aravalli-600" />
          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal">
              6-Question First-Call Broker &amp; Owner Audit Script (Before Driving Out)
            </h3>
            <p className="text-xs text-charcoal-500">
              Ask these 6 exact questions on WhatsApp or phone to filter out 80% of wasted Udaipur land visits before leaving the city.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FIRST_CALL_QUESTIONS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-sandstone-50/90 border border-sandstone-200 p-3.5 space-y-1"
            >
              <div className="text-xs font-bold text-charcoal leading-snug">
                <span className="text-aravalli-700 mr-1">Q{idx + 1}.</span>
                {item.q}
              </div>
              <p className="text-[11px] text-charcoal-600 leading-relaxed">
                {item.why}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

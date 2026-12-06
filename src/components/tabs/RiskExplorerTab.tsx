"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  MapPin,
  ShieldAlert,
  ExternalLink,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  dataset,
  VILLAGES,
  formatJurisdictionBadge,
  formatNumber,
  getBorewellDepthLabel,
  getEnvironmentalFlags,
} from "@/lib/dataset";

interface RiskExplorerTabProps {
  onViewOnMap: (villageId: string) => void;
}

export default function RiskExplorerTab({
  onViewOnMap,
}: RiskExplorerTabProps) {
  const [search, setSearch] = useState("");
  const [archetypeFilter, setArchetypeFilter] = useState<string>("all");
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>("all");
  const [cgwbFilter, setCgwbFilter] = useState<string>("all");
  const [aaiFilter, setAaiFilter] = useState<string>("all");
  const [sweetSpotOnly, setSweetSpotOnly] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | null>("delwara");
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    "rural-2026"
  );

  const filteredVillages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VILLAGES.filter((v) => {
      if (q) {
        const hay = `${v.name} ${v.corridor} ${v.tehsil} ${v.district} ${v.cgwbBlock} ${v.authorityStatus} ${v.legalVerdict}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (archetypeFilter !== "all" && v.archetype !== archetypeFilter) {
        return false;
      }
      if (jurisdictionFilter === "gp" && v.jurisdictionType !== "gram-panchayat") {
        return false;
      }
      if (jurisdictionFilter === "uda" && v.jurisdictionType === "gram-panchayat") {
        return false;
      }
      if (cgwbFilter !== "all" && v.cgwbStatus2025 !== cgwbFilter) {
        return false;
      }
      if (aaiFilter === "clear" && !v.aaiAirportNoiseFlag.startsWith("LOW")) {
        return false;
      }
      if (aaiFilter === "caution" && v.aaiAirportNoiseFlag.startsWith("LOW")) {
        return false;
      }
      if (sweetSpotOnly && !v.sweetSpotFit) {
        return false;
      }
      return true;
    });
  }, [
    search,
    archetypeFilter,
    jurisdictionFilter,
    cgwbFilter,
    aaiFilter,
    sweetSpotOnly,
  ]);

  const sf = dataset.statutoryFramework;
  const ruralRules = (
    sf.conversionRules2026 as { rural_rules_2026: Record<string, unknown> }
  ).rural_rules_2026;
  const urbanRules = (
    sf.conversionRules2026 as { urban_rules_2026: Record<string, unknown> }
  ).urban_rules_2026;
  const bylaws = sf.farmhouseBylaws2025 as Record<string, unknown>;
  const homestay = sf.homestayScheme2026 as Record<string, unknown>;
  const udaTimeline = sf.udaFrameworkTimeline as {
    removals_oct_2026?: { villages_removed?: string[]; reason?: string };
    binding_judgments?: { case: string; court: string; holding: string }[];
    kaya_kavita_ring_road_status?: string;
  };

  const accordionItems = [
    {
      id: "rural-2026",
      title: "1. Rural Conversion Rules, 2026 (Effective 2 Nov 2026 — Gram Panchayat Villages)",
      badge: "≤1,000 sq m Cap",
      content: (
        <div className="space-y-2 text-xs text-charcoal-700 leading-relaxed">
          <p>
            <strong>Statute:</strong> {String(ruralRules.official_name)} (repeals 2007 Rules). Sole authority: <strong>Sub-Divisional Officer (SDO)</strong> via online Form-A with instant system-generated Form-B and 30-day audit.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Residential Cap Slashed:</strong> Single residential unit conversion capped at <strong>1,000 sq m (10,764 sq ft)</strong> — down from 4,000 sq m under 2007 Rules.
            </li>
            <li>
              <strong>Fees &amp; Premium:</strong> ₹2,000 processing fee + <strong>5% of agricultural DLC</strong> (10% above 1,000 sq m colony rate).
            </li>
            <li>
              <strong>Enforcement:</strong> Unauthorized non-agricultural use attracts a steep <strong>4× penalty</strong> (up from 25%) with twice-yearly Patwari inspections (Form-E). Rule 6B commercial RE intimation abolished (mount domestic rooftop solar inside the converted residential block).
            </li>
            <li>
              <strong>Optimal Buyer Strategy:</strong> {String(ruralRules.buyer_strategy_tip)}
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "urban-2026",
      title: "2. Urban Section 90-A Rules, 2026 (UDA Expansion & Fringe Villages)",
      badge: "99-Yr Lease / 10× Freehold",
      content: (
        <div className="space-y-2 text-xs text-charcoal-700 leading-relaxed">
          <p>
            <strong>Statute:</strong> {String(urbanRules.official_name)} (Notified{" "}
            {String(urbanRules.notification_number)}, Gazette {String(urbanRules.gazette_date)}).
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Unified UDH Portal:</strong> Online Form-A self-declaration → automated provisional permission → 10-day scrutiny → 30-day automatic mutation.
            </li>
            <li>
              <strong>Lease &amp; Freehold:</strong> 99-year lease tenure (2.5% annual urban assessment for residential); one-time <strong>10×</strong> multiplier grants freehold patta (8× waives recurring lease rent).
            </li>
            <li>
              <strong>Nathdwara Boundary Trap:</strong> Prior State Government approval is mandatory in{" "}
              <strong>Mount Abu, Jaisalmer, Nathdwara, and Pushkar</strong> — verify any Delwara Khasra lies strictly outside Nathdwara Urban Area limits!
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "bylaws-2025",
      title: "3. Model Rajasthan Building Regulations, 2025 (UDA Farmhouse Bylaws)",
      badge: "≥26,910 sq ft • 10% Cap • 3.0 m Setbacks",
      content: (
        <div className="space-y-2 text-xs text-charcoal-700 leading-relaxed">
          <p>
            <strong>Regulation:</strong> {String(bylaws.regulation_title)} ({String(bylaws.farmhouse_clause)} under UDA Act 2023 Sec 88).
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Minimum Plot Size:</strong> <strong>2,500 sq m (~26,910 sq ft)</strong> for standalone single-farmhouse sanction inside UDA limits.
            </li>
            <li>
              <strong>Coverage &amp; Height:</strong> Max <strong>10% ground coverage</strong> (or 500 sq m, whichever is less → exact 3,000 sq ft on a 30,000 sq ft plot), G+1 up to <strong>10 m height</strong> (+1.2 m plinth).
            </li>
            <li>
              <strong>Setbacks &amp; Road Width:</strong> <strong>3.0 m side &amp; rear setbacks</strong> (relaxed from 9.0 m in legacy 2020 Jaipur bylaws); mandatory <strong>≥9 m (30 ft) recorded Katan Rasta</strong> on BhuNaksha/Sajra.
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "homestay-2026",
      title: "4. Rajasthan Homestay (Paying Guest House) Scheme, 2026",
      badge: "Up to 8 Rooms • No Mandatory Owner Residency",
      content: (
        <div className="space-y-2 text-xs text-charcoal-700 leading-relaxed">
          <p>
            <strong>Scheme:</strong> {String(homestay.official_name)} (notified Feb 2026; repeals 2012/2021 PG schemes).
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Capacity &amp; Operator:</strong> Up to <strong>8 lettable rooms / 24 beds</strong> inside residential premises (no commercial resort conversion required!). Owner residency is <strong>NOT mandatory</strong> — can operate via disclosed caretaker or ≥3-yr lessee.
            </li>
            <li>
              <strong>Registration Fees:</strong> Silver ₹1,000 (60 sq ft min room) / Gold ₹2,000 (120 sq ft min room, attached bath, AC, Wi-Fi, smoke detectors) via Rajasthan SSO. Temporary certificate in 7 working days; 2-year validity.
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "uda-judgments",
      title: "5. UDA 70-Village Churn (Oct 2026 Removals) & Binding High Court / NGT Judgments",
      badge: "Strict Zero-Tolerance on Green Zone & ESZ",
      content: (
        <div className="space-y-2.5 text-xs text-charcoal-700 leading-relaxed">
          <p>
            <strong>Oct 2026 Removals Returned to Gram Panchayat:</strong>{" "}
            {udaTimeline.removals_oct_2026?.villages_removed?.join(", ")} (
            {udaTimeline.removals_oct_2026?.reason}).
          </p>
          <p>
            <strong>Kaya–Kavita Ring Road:</strong>{" "}
            {udaTimeline.kaya_kavita_ring_road_status}
          </p>
          <div className="space-y-1.5 pt-1">
            {(udaTimeline.binding_judgments ?? []).map((j, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-sandstone-50 border border-sandstone-200 p-2.5"
              >
                <div className="font-semibold text-charcoal">
                  {j.case} ({j.court})
                </div>
                <div className="text-charcoal-600 mt-0.5">{j.holding}</div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "official-portals",
      title: "6. Official Master Plan 2031, Apna Khata, BhuNaksha & e-Panjiyan Portals",
      badge: `${sf.officialPortals.length} Verified Links`,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {sf.officialPortals.map((p, idx) => (
            <a
              key={idx}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-2 p-3 rounded-xl bg-sandstone-50 hover:bg-aravalli-50/60 border border-sandstone-200 hover:border-aravalli-300 transition-colors text-xs group"
            >
              <div>
                <div className="font-semibold text-charcoal group-hover:text-aravalli-800">
                  {p.name}
                </div>
                <div className="text-[11px] text-charcoal-500 mt-0.5">
                  {p.note}
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-aravalli-600 shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* PART 1: SEARCHABLE, FILTERABLE 18-VILLAGE RISK EXPLORER */}
      <section className="rounded-2xl bg-white border border-sandstone-200 shadow-card overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-sandstone-200 space-y-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              Water, Master Plan &amp; Legal Risk Explorer (18 Verified Villages)
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Click any village row to inspect its full CGWB 2025 stage, borewell depth, Sajjangarh ESZ edge distance, Dabok Airport bearing, Section 42 risk, and exact red flags.
            </p>
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search village, corridor, tehsil, block…"
                className="w-full rounded-lg border border-sandstone-300 bg-sandstone-50 pl-8 pr-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-aravalli-500"
              />
            </div>

            <select
              aria-label="Filter by archetype"
              value={archetypeFilter}
              onChange={(e) => setArchetypeFilter(e.target.value)}
              className="rounded-lg border border-sandstone-300 bg-white px-2.5 py-2 text-xs text-charcoal"
            >
              <option value="all">All Archetypes</option>
              <option value="hill-valley">Hill-Valley (12)</option>
              <option value="fertile-flat">Fertile-Flat (6)</option>
            </select>

            <select
              aria-label="Filter by jurisdiction"
              value={jurisdictionFilter}
              onChange={(e) => setJurisdictionFilter(e.target.value)}
              className="rounded-lg border border-sandstone-300 bg-white px-2.5 py-2 text-xs text-charcoal"
            >
              <option value="all">All Jurisdictions</option>
              <option value="gp">Gram Panchayat Only</option>
              <option value="uda">UDA Expansion / Fringe</option>
            </select>

            <select
              aria-label="Filter by CGWB 2025 status"
              value={cgwbFilter}
              onChange={(e) => setCgwbFilter(e.target.value)}
              className="rounded-lg border border-sandstone-300 bg-white px-2.5 py-2 text-xs text-charcoal"
            >
              <option value="all">All CGWB 2025</option>
              <option value="Critical">Critical Block</option>
              <option value="Over-Exploited">Over-Exploited Block</option>
            </select>

            <select
              aria-label="Filter by AAI noise flag"
              value={aaiFilter}
              onChange={(e) => setAaiFilter(e.target.value)}
              className="rounded-lg border border-sandstone-300 bg-white px-2.5 py-2 text-xs text-charcoal"
            >
              <option value="all">All AAI Flags</option>
              <option value="clear">AAI Clear Only</option>
              <option value="caution">AAI Noise Check Only</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-charcoal-700">
              <input
                type="checkbox"
                checked={sweetSpotOnly}
                onChange={(e) => setSweetSpotOnly(e.target.checked)}
                className="rounded border-sandstone-300 text-aravalli-600"
              />
              <span>Only show ₹1.00–1.15 Cr Sweet-Spot Fit villages</span>
            </label>
            <span className="text-charcoal-500 tabular-nums">
              Showing <strong>{filteredVillages.length}</strong> of {VILLAGES.length} villages
            </span>
          </div>
        </div>

        {/* Expandable Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                <th className="py-3 px-3 font-semibold">Village</th>
                <th className="py-3 px-3 font-semibold">CGWB 2025</th>
                <th className="py-3 px-3 font-semibold text-right">May–Jun / 12m</th>
                <th className="py-3 px-3 font-semibold">Jurisdiction</th>
                <th className="py-3 px-3 font-semibold">Sec 42 Risk</th>
                <th className="py-3 px-3 font-semibold">AAI Flag</th>
                <th className="py-3 px-3 font-semibold text-right">₹/sq ft</th>
                <th className="py-3 px-3 font-semibold text-center">Sweet Spot</th>
                <th className="py-3 px-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 tabular-nums">
              {filteredVillages.map((v) => {
                const isExpanded = expandedId === v.id;
                const jBadge = formatJurisdictionBadge(v.jurisdictionType);
                const aaiClear = v.aaiAirportNoiseFlag.startsWith("LOW");

                return (
                  <React.Fragment key={v.id}>
                    <tr
                      onClick={() =>
                        setExpandedId(isExpanded ? null : v.id)
                      }
                      className={`cursor-pointer transition-colors ${
                        isExpanded
                          ? "bg-aravalli-50/40"
                          : "hover:bg-sandstone-50/80"
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="font-semibold text-charcoal">
                          #{v.overallRank} {v.name}
                        </div>
                        <div className="text-[11px] text-charcoal-500">
                          {v.corridor} • {v.tehsil} • {v.roadKm} km
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${
                            v.cgwbStatus2025 === "Critical"
                              ? "bg-aravalli-50 text-aravalli-800 border border-aravalli-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {v.cgwbBlock}: {v.cgwbStatus2025}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-charcoal">
                        {v.mayJuneStressScore} / {v.twelveMonthWaterScore}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${
                            jBadge.tone === "sage"
                              ? "bg-aravalli-50 text-aravalli-800"
                              : jBadge.tone === "amber"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-terracotta-50 text-terracotta-700"
                          }`}
                        >
                          {jBadge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-charcoal-700">
                        {v.section42Risk}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${
                            aaiClear
                              ? "bg-aravalli-50 text-aravalli-700"
                              : "bg-amber-100 text-amber-900 font-semibold"
                          }`}
                        >
                          {aaiClear ? "Clear" : "Noise Check"}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-charcoal">
                        ₹{v.rateSqftMid}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {v.sweetSpotFit ? (
                          <CheckCircle2 className="w-4 h-4 text-aravalli-600 inline" />
                        ) : (
                          <XCircle className="w-4 h-4 text-charcoal-400 inline" />
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center gap-1 text-aravalli-700 font-medium">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-sandstone-50/70">
                        <td colSpan={9} className="p-4 sm:p-5">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
                                Hydrogeology &amp; Borewell Audit
                              </div>
                              <div>
                                <strong>CGWB Stage:</strong> {v.cgwbStageNote}
                              </div>
                              <div>
                                <strong>Borewell Depth:</strong>{" "}
                                {getBorewellDepthLabel(v)}
                              </div>
                              <div>
                                <strong>Pre-Monsoon Risk:</strong>{" "}
                                {v.preMonsoonRisk}
                              </div>
                              <div>
                                <strong>Recharge:</strong>{" "}
                                {v.surfaceWaterRecharge}
                              </div>
                              <div>
                                <strong>Water Quality:</strong>{" "}
                                {v.waterQualityRisk}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
                                Zoning, ESZ Edge &amp; AAI Bearing
                              </div>
                              <div>
                                <strong>Legal Verdict:</strong> {v.legalVerdict}
                              </div>
                              <div>
                                <strong>Conversion Route:</strong>{" "}
                                {v.conversionRoute}
                              </div>
                              <div>
                                <strong>Master Plan Note:</strong>{" "}
                                {v.masterPlanZoneNote}
                              </div>
                              <div>
                                <strong>ESZ Edge / Dabok Bearing:</strong>{" "}
                                {v.nearestSajjangarhEszEdgeKm != null
                                  ? `${v.nearestSajjangarhEszEdgeKm} km from ESZ`
                                  : "Clear"}{" "}
                                • Bearing {v.dabokArpBearingDeg ?? "N/A"}°
                              </div>
                              <div>
                                <strong>AAI Status:</strong>{" "}
                                {v.aaiAirportNoiseFlag}
                              </div>
                            </div>

                            <div className="space-y-2.5 flex flex-col justify-between">
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-terracotta-700">
                                  Red Flags &amp; Environmental Checks
                                </div>
                                <ul className="list-disc pl-4 space-y-0.5 text-terracotta-700">
                                  {v.keyRedFlags.map((flag, i) => (
                                    <li key={i}>{flag}</li>
                                  ))}
                                  {getEnvironmentalFlags(v).map((ef, i) => (
                                    <li key={`ef-${i}`} className="text-charcoal-600">
                                      {ef}
                                    </li>
                                  ))}
                                </ul>
                                <div className="pt-1 text-charcoal-600">
                                  <strong>Achievable @ ₹1.05 Cr:</strong>{" "}
                                  {formatNumber(v.achievableSqftAt105L)} sq ft •{" "}
                                  <strong>5-Yr CAGR:</strong> {v.appreciation5yrCagr}
                                </div>
                              </div>

                              <div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onViewOnMap(v.id);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-aravalli-600 hover:bg-aravalli-700 text-white text-xs font-semibold"
                                >
                                  <MapPin className="w-3.5 h-3.5" />
                                  Inspect on Corridor Map
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* PART 2: HARD AUTO-REJECT & VETOED POCKETS TABLE (ALL 13) */}
      <section className="rounded-2xl bg-white border border-veto-100 shadow-card overflow-hidden">
        <div className="p-5 sm:p-6 bg-veto-50/50 border-b border-veto-100 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-veto-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-charcoal">
              Hard Auto-Reject &amp; Vetoed Pockets ({dataset.vetoedPockets.length} Excluded Belts)
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
              Zero-tolerance exclusions for industrial heavy-metal plumes (Debari, Bichhri, Madri, Sakroda), phosphate/fluorosis mining (Umarda, Jhamarkotra), Sajjangarh ESZ, lake catchments, Dabok core funnel, and over-budget/distant tracts.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Pocket / Belt</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Distance (SL / Road)</th>
                <th className="py-3 px-4 font-semibold">Evidence &amp; Disqualification Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100">
              {dataset.vetoedPockets.map((vp) => (
                <tr key={vp.id} className="hover:bg-veto-50/30">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        vp.action === "HARD VETO"
                          ? "bg-veto-600 text-white"
                          : vp.action === "EXCLUDED"
                          ? "bg-terracotta-500 text-white"
                          : "bg-charcoal-500 text-white"
                      }`}
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {vp.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-charcoal">
                    {vp.name}
                  </td>
                  <td className="py-3 px-4 text-charcoal-600 whitespace-nowrap">
                    {vp.category}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap text-charcoal-600">
                    {vp.straightLineKm} km / {vp.roadKm} km
                  </td>
                  <td className="py-3 px-4 text-charcoal-700 leading-relaxed max-w-xl">
                    {vp.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PART 3: 2026 STATUTORY RULES REFERENCE ACCORDION */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-aravalli-600" />
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-charcoal">
              2025–2026 Rajasthan Statutory Rules &amp; Official Portal Reference
            </h2>
            <p className="text-xs text-charcoal-500">
              Verified statutory rules governing rural/urban land conversion, farmhouse building bylaws, homestay licensing, and Master Plan 2031 verification.
            </p>
          </div>
        </div>

        <div className="divide-y divide-sandstone-200 border border-sandstone-200 rounded-xl overflow-hidden">
          {accordionItems.map((item) => {
            const isOpen = openAccordion === item.id;
            return (
              <div key={item.id} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-sandstone-50 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-charcoal">
                      {item.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-aravalli-50 border border-aravalli-200 text-[11px] font-medium text-aravalli-800">
                      {item.badge}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-charcoal-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-charcoal-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-sandstone-100 bg-sandstone-50/40">
                    {item.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

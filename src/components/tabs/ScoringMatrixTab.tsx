"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";
import {
  RotateCcw,
  Download,
  ArrowUp,
  ArrowDown,
  Minus,
  MapPin,
  Sliders,
  TrendingUp,
  GraduationCap,
  Layers,
  Bus,
} from "lucide-react";
import {
  dataset,
  BuyerConfig,
  SCORING_PRESETS,
  VILLAGES,
  getEffectiveWeightsForConfig,
  rankVillagesByWeights,
  exportRankedVillagesToCsv,
  formatNumber,
} from "@/lib/dataset";
import type { ScoringCriterionKey, ScoringWeights } from "@/types/farmhouse";

interface ScoringMatrixTabProps {
  buyerConfig: BuyerConfig;
  onViewOnMap: (villageId: string) => void;
}

type MatrixView = "combined" | "resale" | "schools";

const RADAR_COLORS = ["#1F6F5B", "#C26D3A", "#1E3A5F"];

function ScoreBar({
  value,
  colorClass = "bg-aravalli-600",
}: {
  value: number;
  colorClass?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 justify-end tabular-nums">
      <div className="w-12 h-1.5 rounded-full bg-sandstone-200 overflow-hidden hidden sm:block">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="font-medium text-charcoal w-6 text-right">{value}</span>
    </div>
  );
}

export default function ScoringMatrixTab({
  buyerConfig,
  onViewOnMap,
}: ScoringMatrixTabProps) {
  const [weights, setWeights] = useState<ScoringWeights>(() =>
    getEffectiveWeightsForConfig(buyerConfig)
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    buyerConfig.budgetUnlimited ? "non-monetary" : "balanced"
  );
  const [matrixView, setMatrixView] = useState<MatrixView>("combined");
  const [compareIds, setCompareIds] = useState<string[]>([
    "delwara",
    "iswal",
    "karanpur",
  ]);

  // Sync slider weights whenever user updates global Budget Mode or Airbnb parameter
  useEffect(() => {
    setWeights(getEffectiveWeightsForConfig(buyerConfig));
    setActivePresetId(
      buyerConfig.budgetUnlimited && buyerConfig.airbnbEnabled
        ? "non-monetary"
        : !buyerConfig.budgetUnlimited && buyerConfig.airbnbEnabled
        ? "balanced"
        : "custom"
    );
  }, [buyerConfig.budgetUnlimited, buyerConfig.airbnbEnabled, buyerConfig]);

  const rawWeightSum = useMemo(
    () => Object.values(weights).reduce((a, b) => a + b, 0),
    [weights]
  );

  const ranked = useMemo(
    () => rankVillagesByWeights(weights, buyerConfig),
    [weights, buyerConfig]
  );

  const resaleRanked = useMemo(
    () =>
      [...VILLAGES].sort(
        (a, b) =>
          b.resaleProfile.resaleScore - a.resaleProfile.resaleScore ||
          b.compositeScore - a.compositeScore
      ),
    []
  );

  const schoolRanked = useMemo(
    () =>
      [...VILLAGES].sort(
        (a, b) =>
          b.schoolProfile.schoolScore - a.schoolProfile.schoolScore ||
          a.schoolProfile.nearestSchoolDriveMin -
            b.schoolProfile.nearestSchoolDriveMin ||
          b.compositeScore - a.compositeScore
      ),
    []
  );

  const top10ChartData = useMemo(() => {
    if (matrixView === "resale") {
      return resaleRanked.slice(0, 10).map((v, i) => ({
        name: v.name.split(" (")[0],
        score: v.resaleProfile.resaleScore,
        archetype: v.archetype,
        rank: i + 1,
      }));
    }
    if (matrixView === "schools") {
      return schoolRanked.slice(0, 10).map((v, i) => ({
        name: v.name.split(" (")[0],
        score: v.schoolProfile.schoolScore,
        archetype: v.archetype,
        rank: i + 1,
      }));
    }
    return ranked.slice(0, 10).map((r) => ({
      name: r.village.name.split(" (")[0],
      score: r.liveScore,
      archetype: r.village.archetype,
      rank: r.liveRank,
    }));
  }, [matrixView, ranked, resaleRanked, schoolRanked]);

  const radarData = useMemo(() => {
    const selectedVillages = compareIds
      .map((id) => VILLAGES.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));

    const shortLabels: Record<ScoringCriterionKey, string> = {
      waterSecurity: "Water",
      legalClarity: "Legal",
      budgetValue: "Budget",
      resaleLiquidity: "Resale",
      schoolAccess: "Schools",
      livabilityConnectivity: "Livability",
      airbnbScenicAppeal: "Airbnb/View",
      soilFarmingSuitability: "Soil",
    };

    return dataset.scoringConfig.criteria.map((c) => {
      const row: Record<string, string | number> = {
        dimension: shortLabels[c.key] ?? c.label.split(" (")[0],
      };
      selectedVillages.forEach((v) => {
        row[v.id] = v.scores[c.key];
      });
      return row;
    });
  }, [compareIds]);

  const handleWeightChange = (key: ScoringCriterionKey, value: number) => {
    setActivePresetId("custom");
    setWeights((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (presetId: string) => {
    const preset = SCORING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setWeights({ ...preset.weights });
    if (presetId === "resale-liquidity") setMatrixView("resale");
    else if (presetId === "family-schools") setMatrixView("schools");
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleExportCsv = () => {
    const csv = exportRankedVillagesToCsv(ranked, weights);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `udaipur-farmhouse-ranked-18-villages-${activePresetId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Weight Sliders Panel */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              8-Dimension Decision Matrix, Resalability &amp; Udaipur Schools
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Adjust priorities across all 8 evaluation dimensions — including{" "}
              <strong className="text-charcoal">Resalability &amp; Exit Liquidity</strong>{" "}
              and{" "}
              <strong className="text-charcoal">Udaipur School Nearness</strong>.
              Weights auto-normalize to 100% and re-rank all 18 verified villages live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SCORING_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                title={p.description}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  activePresetId === p.id
                    ? "bg-aravalli-600 text-white border-aravalli-600 shadow-sm"
                    : "bg-sandstone-50 text-charcoal-700 border-sandstone-300 hover:bg-sandstone-100"
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                applyPreset("balanced");
                setMatrixView("combined");
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-sandstone-300 text-charcoal-600 hover:bg-sandstone-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-charcoal text-white hover:bg-charcoal-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* 8 Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 pt-2 border-t border-sandstone-100">
          {dataset.scoringConfig.criteria.map((c) => {
            const rawVal = weights[c.key];
            const effPct =
              rawWeightSum > 0 ? (rawVal / rawWeightSum) * 100 : 0;
            const isNew =
              c.key === "resaleLiquidity" || c.key === "schoolAccess";
            return (
              <div
                key={c.key}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  isNew
                    ? "bg-aravalli-50/40 border-aravalli-200/80"
                    : "bg-sandstone-50/80 border-sandstone-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label
                    htmlFor={`weight-${c.key}`}
                    className="text-xs font-semibold text-charcoal leading-snug"
                  >
                    {c.label}
                  </label>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-sm font-bold text-aravalli-700">
                      {effPct.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-charcoal-500 block">
                      raw {rawVal} (def {c.defaultWeight})
                    </span>
                  </div>
                </div>
                <input
                  id={`weight-${c.key}`}
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={rawVal}
                  onChange={(e) =>
                    handleWeightChange(c.key, Number(e.target.value))
                  }
                  className="w-full mewar-slider"
                />
                <p className="text-[11px] text-charcoal-500 leading-snug">
                  {c.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500 pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-aravalli-600" />
            Raw slider sum:{" "}
            <strong className="text-charcoal tabular-nums">{rawWeightSum}</strong>{" "}
            {rawWeightSum === 0 ? (
              <span>(reverted to canonical default weights)</span>
            ) : (
              <>
                → auto-normalized to <strong className="text-charcoal">100.0%</strong>
              </>
            )}
          </span>
          <span className="tabular-nums">
            Live #1:{" "}
            <strong className="text-aravalli-700">
              {ranked[0]?.village.name} ({ranked[0]?.liveScore.toFixed(1)})
            </strong>{" "}
            • #1 Resale:{" "}
            <strong className="text-charcoal">
              {resaleRanked[0]?.name} ({resaleRanked[0]?.resaleProfile.resaleScore})
            </strong>{" "}
            • #1 Schools:{" "}
            <strong className="text-sky-700">
              {schoolRanked[0]?.name} ({schoolRanked[0]?.schoolProfile.schoolScore})
            </strong>
          </span>
        </div>
      </section>

      {/* Two Recharts Visualizations: Top-10 Bar + 8-Axis Radar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top-10 Horizontal Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-sandstone-200 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-serif text-base font-semibold text-charcoal">
                {matrixView === "resale"
                  ? "Top-10 Villages by Resalability & Exit Liquidity"
                  : matrixView === "schools"
                  ? "Top-10 Villages by Udaipur School Availability & Nearness"
                  : "Top-10 Live 8-Factor Composite Scores"}
              </h3>
              <p className="text-xs text-charcoal-500">
                Colored by archetype: Sage = Hill-Valley, Terracotta = Fertile-Flat
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] shrink-0">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-aravalli-600" />
                Hill-Valley
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-terracotta-500" />
                Fertile-Flat
              </span>
            </div>
          </div>

          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top10ChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  domain={[40, 100]}
                  tick={{ fontSize: 11, fill: "#47554F" }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={108}
                  tick={{ fontSize: 11, fill: "#1C2421", fontWeight: 500 }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `${Number(value).toFixed(1)} / 100`,
                    matrixView === "resale"
                      ? "Resale Score"
                      : matrixView === "schools"
                      ? "School Score"
                      : "Live Score",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E6DFD1",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={22}>
                  {top10ChartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.archetype === "hill-valley"
                          ? "#1F6F5B"
                          : "#C26D3A"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 8-Axis Radar Comparison */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-sandstone-200 p-5 shadow-card flex flex-col">
          <div className="mb-2">
            <h3 className="font-serif text-base font-semibold text-charcoal">
              8-Dimension Village Radar Compare
            </h3>
            <p className="text-xs text-charcoal-500">
              Select 2–3 villages below to compare Water, Legal, Resale, Schools &amp; more
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-2 max-h-20 overflow-y-auto py-1">
            {VILLAGES.map((v) => {
              const idx = compareIds.indexOf(v.id);
              const selected = idx !== -1;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleToggleCompare(v.id)}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                    selected
                      ? "text-white border-transparent"
                      : "bg-sandstone-50 text-charcoal-600 border-sandstone-200 hover:bg-sandstone-100"
                  }`}
                  style={
                    selected
                      ? { backgroundColor: RADAR_COLORS[idx % RADAR_COLORS.length] }
                      : undefined
                  }
                >
                  {v.name.split(" (")[0]}
                </button>
              );
            })}
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="70%">
                <PolarGrid stroke="#E6DFD1" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fontSize: 10, fill: "#47554F" }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 9, fill: "#63726C" }}
                />
                {compareIds.map((id, idx) => {
                  const v = VILLAGES.find((x) => x.id === id);
                  if (!v) return null;
                  const color = RADAR_COLORS[idx % RADAR_COLORS.length];
                  return (
                    <Radar
                      key={v.id}
                      name={v.name.split(" (")[0]}
                      dataKey={v.id}
                      stroke={color}
                      fill={color}
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  );
                })}
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E6DFD1",
                    fontSize: "12px",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Matrix Switcher + Dedicated Views (Combined 8-Factor | Resalability | Udaipur Schools) */}
      <section className="rounded-2xl bg-white border border-sandstone-200 shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-sandstone-200 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal">
                {matrixView === "combined"
                  ? `Combined 8-Factor Decision Matrix (All ${VILLAGES.length} Verified Villages)`
                  : matrixView === "resale"
                  ? `Resalability & Future Ease-of-Resale Scoring Matrix (All ${VILLAGES.length} Villages)`
                  : `Udaipur School Availability & Nearness Scoring Matrix (All ${VILLAGES.length} Villages)`}
              </h3>
              <p className="text-xs text-charcoal-500 mt-0.5">
                {matrixView === "combined"
                  ? "Rank delta compares your live weighted rank against canonical balanced 8-factor defaults."
                  : matrixView === "resale"
                  ? "Formula: 35% Buyer-Pool Depth + 25% 4-Lane Highway Visibility + 25% Title Transferability + 15% Ticket Flexibility."
                  : `Benchmarked against ${dataset.udaipurSchoolsDirectory.length} verified Udaipur CBSE schools (DPS, Witty, Seedling, The Study, Rockwoods, Ryan, MDS, KV-1, St. Paul's, CPS, St. Anthony's, Central Academy, MMPS, St. Mary's). Formula: 45% Proximity + 35% Count ≤40 min + 20% School-Bus Feasibility.`}
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-sandstone-100 p-1 border border-sandstone-200 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setMatrixView("combined")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  matrixView === "combined"
                    ? "bg-white text-charcoal shadow-sm"
                    : "text-charcoal-600 hover:text-charcoal"
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-aravalli-600" />
                Combined (8-Factor)
              </button>
              <button
                type="button"
                onClick={() => setMatrixView("resale")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  matrixView === "resale"
                    ? "bg-white text-charcoal shadow-sm"
                    : "text-charcoal-600 hover:text-charcoal"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 text-aravalli-600" />
                Resalability Matrix
              </button>
              <button
                type="button"
                onClick={() => setMatrixView("schools")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  matrixView === "schools"
                    ? "bg-white text-charcoal shadow-sm"
                    : "text-charcoal-600 hover:text-charcoal"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-sky-600" />
                Schools Matrix
              </button>
            </div>
          </div>
        </div>

        {/* VIEW 1: COMBINED 8-FACTOR MATRIX */}
        {matrixView === "combined" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                  <th className="py-3 px-3 font-semibold">Rank</th>
                  <th className="py-3 px-2 font-semibold">Delta</th>
                  <th className="py-3 px-3 font-semibold">Village &amp; Corridor</th>
                  <th className="py-3 px-2.5 font-semibold">Type</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Live</th>
                  <th className="py-3 px-2 font-semibold text-right">Water</th>
                  <th className="py-3 px-2 font-semibold text-right">Legal</th>
                  <th className="py-3 px-2 font-semibold text-right">Budget</th>
                  <th className="py-3 px-2 font-semibold text-right text-aravalli-800">
                    Resale
                  </th>
                  <th className="py-3 px-2 font-semibold text-right text-sky-800">
                    Schools
                  </th>
                  <th className="py-3 px-2 font-semibold text-right">Livab.</th>
                  <th className="py-3 px-2 font-semibold text-right">Airbnb</th>
                  <th className="py-3 px-2 font-semibold text-right">Soil</th>
                  <th className="py-3 px-2.5 font-semibold text-right">₹/sf</th>
                  <th className="py-3 px-2.5 font-semibold text-right">
                    {buyerConfig.budgetUnlimited ? "Target Cost" : "Sq Ft Fit"}
                  </th>
                  <th className="py-3 px-2.5 font-semibold text-center">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100 tabular-nums">
                {ranked.map((r) => {
                  const v = r.village;
                  const isHV = v.archetype === "hill-valley";
                  return (
                    <tr
                      key={v.id}
                      className={`hover:bg-sandstone-50/90 transition-colors ${
                        r.liveRank <= 5 ? "bg-aravalli-50/20" : ""
                      }`}
                    >
                      <td className="py-3 px-3 font-bold text-charcoal">
                        #{r.liveRank}
                      </td>
                      <td className="py-3 px-2">
                        {r.rankDelta > 0 ? (
                          <span className="inline-flex items-center gap-0.5 text-aravalli-700 font-semibold">
                            <ArrowUp className="w-3 h-3" />
                            {r.rankDelta}
                          </span>
                        ) : r.rankDelta < 0 ? (
                          <span className="inline-flex items-center gap-0.5 text-terracotta-600 font-semibold">
                            <ArrowDown className="w-3 h-3" />
                            {Math.abs(r.rankDelta)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-charcoal-400">
                            <Minus className="w-3 h-3" />
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-charcoal">{v.name}</div>
                        <div className="text-[11px] text-charcoal-500">
                          {v.corridor} • {v.roadKm} km
                        </div>
                      </td>
                      <td className="py-3 px-2.5">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            isHV
                              ? "bg-aravalli-50 text-aravalli-800 border border-aravalli-200"
                              : "bg-terracotta-50 text-terracotta-700 border border-terracotta-200"
                          }`}
                        >
                          {isHV ? "Hill-Valley" : "Fertile-Flat"}
                        </span>
                      </td>
                      <td className="py-3 px-2.5 text-right font-bold text-aravalli-700 text-sm">
                        {r.liveScore.toFixed(1)}
                      </td>
                      <td className="py-3 px-2 text-right">{v.scores.waterSecurity}</td>
                      <td className="py-3 px-2 text-right">{v.scores.legalClarity}</td>
                      <td className="py-3 px-2 text-right">
                        {r.dynamicBudgetScore ?? v.scores.budgetValue}
                      </td>
                      <td className="py-3 px-2 text-right font-semibold text-aravalli-800">
                        {v.scores.resaleLiquidity}
                      </td>
                      <td className="py-3 px-2 text-right font-semibold text-sky-800">
                        {v.scores.schoolAccess}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {v.scores.livabilityConnectivity}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {v.scores.airbnbScenicAppeal}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {v.scores.soilFarmingSuitability}
                      </td>
                      <td className="py-3 px-2.5 text-right font-semibold text-charcoal">
                        ₹{v.rateSqftMid}
                      </td>
                      <td className="py-3 px-2.5 text-right text-charcoal-600">
                        {buyerConfig.budgetUnlimited
                          ? `₹${((r.estimatedLandCostLakhs ?? 0) / 100).toFixed(2)} Cr`
                          : formatNumber(r.achievableSqft ?? v.achievableSqftAt105L)}
                      </td>
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => onViewOnMap(v.id)}
                          title={`View ${v.name} on Map`}
                          className="p-1.5 rounded-lg text-aravalli-700 hover:bg-aravalli-50 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 2: RESALABILITY & EXIT LIQUIDITY MATRIX */}
        {matrixView === "resale" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                  <th className="py-3 px-3 font-semibold">Resale #</th>
                  <th className="py-3 px-3 font-semibold">Village &amp; Corridor</th>
                  <th className="py-3 px-3 font-semibold text-right">Score</th>
                  <th className="py-3 px-3 font-semibold">Est. Exit &amp; Tier</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Buyer Pool (35%)</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Highway (25%)</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Title Clean (25%)</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Ticket Flex (15%)</th>
                  <th className="py-3 px-2.5 font-semibold text-right">5-Yr CAGR</th>
                  <th className="py-3 px-3 font-semibold">Primary Buyer Pool &amp; Exit Notes</th>
                  <th className="py-3 px-2.5 font-semibold text-center">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100">
                {resaleRanked.map((v, i) => {
                  const rp = v.resaleProfile;
                  const tierTone =
                    rp.resaleScore >= 82
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : rp.resaleScore >= 75
                      ? "bg-aravalli-50 text-aravalli-800 border-aravalli-200"
                      : rp.resaleScore >= 65
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-veto-50 text-veto-700 border-veto-200";
                  return (
                    <tr
                      key={v.id}
                      className={`hover:bg-sandstone-50/90 transition-colors ${
                        i < 5 ? "bg-aravalli-50/20" : ""
                      }`}
                    >
                      <td className="py-3 px-3 font-bold text-charcoal tabular-nums">
                        #{rp.resaleRank}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-charcoal">{v.name}</div>
                        <div className="text-[11px] text-charcoal-500">
                          {v.corridor} • ₹{v.rateSqftMid}/sq ft
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-aravalli-700 text-sm tabular-nums">
                        {rp.resaleScore}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums ${tierTone}`}
                        >
                          {rp.estimatedExitMonths} • {rp.liquidityTier}
                        </span>
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={rp.subScores.buyerPoolDepth} colorClass="bg-aravalli-600" />
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={rp.subScores.highwayVisibility} colorClass="bg-sky-600" />
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={rp.subScores.titleTransferability} colorClass="bg-emerald-600" />
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={rp.subScores.ticketFlexibility} colorClass="bg-amber-600" />
                      </td>
                      <td className="py-3 px-2.5 text-right font-medium text-charcoal tabular-nums whitespace-nowrap">
                        {v.appreciation5yrCagr}
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="font-medium text-charcoal text-[11px] leading-snug">
                          {rp.primaryBuyerPool}
                        </div>
                        <div className="text-[11px] text-charcoal-500 leading-snug mt-0.5">
                          {rp.exitFrictionNote}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => onViewOnMap(v.id)}
                          title={`View ${v.name} on Map`}
                          className="p-1.5 rounded-lg text-aravalli-700 hover:bg-aravalli-50 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 3: UDAIPUR SCHOOL AVAILABILITY & NEARNESS MATRIX */}
        {matrixView === "schools" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                  <th className="py-3 px-3 font-semibold">School #</th>
                  <th className="py-3 px-3 font-semibold">Village &amp; Corridor</th>
                  <th className="py-3 px-3 font-semibold text-right">Score</th>
                  <th className="py-3 px-3 font-semibold">Nearest Top School</th>
                  <th className="py-3 px-2.5 font-semibold text-right">≤25m / ≤35m / ≤40m</th>
                  <th className="py-3 px-3 font-semibold">School Bus Feasibility</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Prox (45%)</th>
                  <th className="py-3 px-2.5 font-semibold text-right">Depth (35%)</th>
                  <th className="py-3 px-3 font-semibold">Top-4 Verified Schools &amp; Commute Notes</th>
                  <th className="py-3 px-2.5 font-semibold text-center">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100">
                {schoolRanked.map((v, i) => {
                  const sp = v.schoolProfile;
                  const busTone =
                    sp.schoolBusCoverage.startsWith("Confirmed")
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : sp.schoolBusCoverage.startsWith("Highway")
                      ? "bg-sky-50 text-sky-800 border-sky-200"
                      : sp.schoolBusCoverage.startsWith("Verify")
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-veto-50 text-veto-700 border-veto-200";
                  return (
                    <tr
                      key={v.id}
                      className={`hover:bg-sandstone-50/90 transition-colors ${
                        i < 6 ? "bg-sky-50/20" : ""
                      }`}
                    >
                      <td className="py-3 px-3 font-bold text-charcoal tabular-nums">
                        #{sp.schoolRank}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-charcoal">{v.name}</div>
                        <div className="text-[11px] text-charcoal-500">
                          {v.corridor} • {v.roadKm} km city
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-sky-700 text-sm tabular-nums">
                        {sp.schoolScore}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-charcoal leading-snug">
                          {sp.nearestSchoolName}
                        </div>
                        <div className="text-[11px] text-sky-800 font-medium tabular-nums">
                          ~{sp.nearestSchoolDriveMin} min ({sp.nearestSchoolRoadKm} km) • {sp.nearestSchoolLocation}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 text-right tabular-nums whitespace-nowrap">
                        <span className="font-bold text-charcoal">
                          {sp.schoolsWithin25MinCount}
                        </span>
                        <span className="text-charcoal-400"> / </span>
                        <span className="font-semibold text-sky-700">
                          {sp.schoolsWithin35MinCount}
                        </span>
                        <span className="text-charcoal-400"> / </span>
                        <span className="text-charcoal-600">
                          {sp.schoolsWithin40MinCount}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${busTone}`}
                        >
                          <Bus className="w-3 h-3 shrink-0" />
                          {sp.schoolBusCoverage}
                        </span>
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={sp.subScores.nearestProximity} colorClass="bg-sky-600" />
                      </td>
                      <td className="py-3 px-2.5">
                        <ScoreBar value={sp.subScores.availabilityDepth} colorClass="bg-aravalli-600" />
                      </td>
                      <td className="py-3 px-3 max-w-sm space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {sp.nearestSchoolsList.map((sc) => (
                            <span
                              key={sc.name}
                              className="inline-flex px-1.5 py-0.5 rounded bg-sandstone-100 text-charcoal-700 text-[10px] font-medium tabular-nums"
                            >
                              {sc.name.replace(" Modern Public School", "").replace(" Sr. Sec. School", "").replace(" International School", "").replace(" High School", "")}: {sc.driveMin}m ({sc.roadKm}km)
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-charcoal-500 leading-snug">
                          {sp.commuteNote}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => onViewOnMap(v.id)}
                          title={`View ${v.name} on Map`}
                          className="p-1.5 rounded-lg text-aravalli-700 hover:bg-aravalli-50 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="px-4 py-3 bg-sandstone-50 border-t border-sandstone-200 text-[11px] text-charcoal-600">
              <strong>Methodology &amp; Verification Note:</strong> Drive times are corridor-routed morning-traffic estimates from village center to 14 verified Udaipur CBSE schools (bypassing mountain cross-cuts on SW SH-50 hills via Sisarma/Nai). Always verify exact door-to-door school-bus route stops directly with the school transport desk before signing an agreement.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

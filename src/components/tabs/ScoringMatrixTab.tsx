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

const RADAR_COLORS = ["#1F6F5B", "#C26D3A", "#1E3A5F"];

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
  const [compareIds, setCompareIds] = useState<string[]>([
    "delwara",
    "karanpur",
    "barapal",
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

  const top10ChartData = useMemo(
    () =>
      ranked.slice(0, 10).map((r) => ({
        name: r.village.name.split(" (")[0],
        score: r.liveScore,
        archetype: r.village.archetype,
        rank: r.liveRank,
      })),
    [ranked]
  );

  const radarData = useMemo(() => {
    const selectedVillages = compareIds
      .map((id) => VILLAGES.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));

    return dataset.scoringConfig.criteria.map((c) => {
      const row: Record<string, string | number> = {
        dimension: c.label.split(" (")[0].replace(" & ", "/"),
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
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev; // Keep at least 2 villages on radar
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
              Weighted Decision Matrix & Live Scoring Sliders
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Adjust priorities across all 6 evaluation dimensions. Weights normalize automatically to 100% and re-rank all 18 verified villages in real time.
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
              onClick={() => applyPreset("balanced")}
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

        {/* 6 Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-sandstone-100">
          {dataset.scoringConfig.criteria.map((c) => {
            const rawVal = weights[c.key];
            const effPct =
              rawWeightSum > 0 ? (rawVal / rawWeightSum) * 100 : 0;
            return (
              <div
                key={c.key}
                className="rounded-xl bg-sandstone-50/80 border border-sandstone-200 p-3.5 space-y-2"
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
            </strong>
          </span>
        </div>
      </section>

      {/* Two Recharts Visualizations: Top-10 Bar + 2-3 Village Radar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top-10 Horizontal Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-sandstone-200 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-serif text-base font-semibold text-charcoal">
                Top-10 Live Weighted Composite Scores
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
                  domain={[50, 100]}
                  tick={{ fontSize: 11, fill: "#47554F" }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={108}
                  tick={{ fontSize: 11, fill: "#1C2421", fontWeight: 500 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(1)} / 100`, "Live Score"]}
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

        {/* 6-Axis Radar Comparison */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-sandstone-200 p-5 shadow-card flex flex-col">
          <div className="mb-2">
            <h3 className="font-serif text-base font-semibold text-charcoal">
              6-Dimension Village Radar Compare
            </h3>
            <p className="text-xs text-charcoal-500">
              Select 2–3 villages below to compare trade-offs across all criteria
            </p>
          </div>

          {/* Village selector chips */}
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
              <RadarChart data={radarData} outerRadius="72%">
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

      {/* Live Re-Ranking 18-Village Table */}
      <section className="rounded-2xl bg-white border border-sandstone-200 shadow-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-sandstone-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal">
              Live Re-Ranked Decision Matrix (All {VILLAGES.length} Verified Villages)
            </h3>
            <p className="text-xs text-charcoal-500">
              Rank delta compares your live weighted rank against canonical balanced defaults.
            </p>
          </div>
          <span className="text-xs text-charcoal-500 tabular-nums">
            Showing {ranked.length} villages
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-sandstone-50 border-b border-sandstone-200 text-[11px] uppercase tracking-wider text-charcoal-500">
                <th className="py-3 px-3 font-semibold">Rank</th>
                <th className="py-3 px-3 font-semibold">Delta</th>
                <th className="py-3 px-3 font-semibold">Village & Corridor</th>
                <th className="py-3 px-3 font-semibold">Archetype</th>
                <th className="py-3 px-3 font-semibold text-right">Live Score</th>
                <th className="py-3 px-2.5 font-semibold text-right">Water</th>
                <th className="py-3 px-2.5 font-semibold text-right">Legal</th>
                <th className="py-3 px-2.5 font-semibold text-right">Budget</th>
                <th className="py-3 px-2.5 font-semibold text-right">Livab.</th>
                <th className="py-3 px-2.5 font-semibold text-right">Airbnb</th>
                <th className="py-3 px-2.5 font-semibold text-right">Soil</th>
                <th className="py-3 px-3 font-semibold text-right">₹/sq ft</th>
                <th className="py-3 px-3 font-semibold text-right">Sq Ft @ 1.05Cr</th>
                <th className="py-3 px-3 font-semibold text-center">Map</th>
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
                    <td className="py-3 px-3">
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
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          isHV
                            ? "bg-aravalli-50 text-aravalli-800 border border-aravalli-200"
                            : "bg-terracotta-50 text-terracotta-700 border border-terracotta-200"
                        }`}
                      >
                        {isHV ? "Hill-Valley" : "Fertile-Flat"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-aravalli-700 text-sm">
                      {r.liveScore.toFixed(1)}
                    </td>
                    <td className="py-3 px-2.5 text-right">{v.scores.waterSecurity}</td>
                    <td className="py-3 px-2.5 text-right">{v.scores.legalClarity}</td>
                    <td className="py-3 px-2.5 text-right">{v.scores.budgetValue}</td>
                    <td className="py-3 px-2.5 text-right">
                      {v.scores.livabilityConnectivity}
                    </td>
                    <td className="py-3 px-2.5 text-right">
                      {v.scores.airbnbScenicAppeal}
                    </td>
                    <td className="py-3 px-2.5 text-right">
                      {v.scores.soilFarmingSuitability}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-charcoal">
                      ₹{v.rateSqftMid}
                    </td>
                    <td className="py-3 px-3 text-right text-charcoal-600">
                      {formatNumber(v.achievableSqftAt105L)}
                    </td>
                    <td className="py-3 px-3 text-center">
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
      </section>
    </div>
  );
}

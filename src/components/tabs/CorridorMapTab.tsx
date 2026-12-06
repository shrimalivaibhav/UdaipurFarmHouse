"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Layers,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  Plane,
  Car,
  X,
  Calculator,
  Eye,
  EyeOff,
  Compass,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import {
  dataset,
  VILLAGES,
  BuyerConfig,
  evaluateVillagesForConfig,
  formatInr,
  formatLakhs,
  formatNumber,
  formatJurisdictionBadge,
  getBorewellDepthLabel,
  getEnvironmentalFlags,
} from "@/lib/dataset";
import type {
  BasemapStyle,
  MapColorMode,
} from "@/components/tabs/CorridorLeafletMap";
import type { Village } from "@/types/farmhouse";

const CorridorLeafletMap = dynamic(
  () => import("@/components/tabs/CorridorLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-sandstone-100 text-charcoal-500 text-sm">
        Loading interactive Mewar GIS corridor map…
      </div>
    ),
  }
);

interface CorridorMapTabProps {
  buyerConfig: BuyerConfig;
  initialSelectedVillageId: string | null;
  onSelectVillage: (id: string | null) => void;
  onLoadInCapex: (villageId: string) => void;
}

const COLOR_MODES: { id: MapColorMode; label: string }[] = [
  { id: "composite", label: "Composite Score" },
  { id: "resale", label: "Resalability" },
  { id: "schools", label: "School Nearness" },
  { id: "water", label: "May–June Water" },
  { id: "price", label: "Price (₹/sq ft)" },
  { id: "archetype", label: "Archetype" },
  { id: "jurisdiction", label: "Jurisdiction (GP/UDA)" },
];

export default function CorridorMapTab({
  buyerConfig,
  initialSelectedVillageId,
  onSelectVillage,
  onLoadInCapex,
}: CorridorMapTabProps) {
  const evaluatedMap = useMemo(() => {
    const res = evaluateVillagesForConfig(buyerConfig);
    return new Map(res.ranked.map((r) => [r.village.id, r]));
  }, [buyerConfig]);
  const [colorMode, setColorMode] = useState<MapColorMode>("composite");
  const [basemap, setBasemap] = useState<BasemapStyle>("topo");
  const [showRings, setShowRings] = useState(true);
  const [showRunwayAxis, setShowRunwayAxis] = useState(true);
  const [showVetoedPins, setShowVetoedPins] = useState(true);
  const [showLayerPanel, setShowLayerPanel] = useState(false);

  const [visibleExclusionIds, setVisibleExclusionIds] = useState<
    Record<string, boolean>
  >(() => {
    const init: Record<string, boolean> = {};
    dataset.exclusionZones.forEach((z) => {
      init[z.id] = true;
    });
    return init;
  });

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedVillageId ?? dataset.topPicks.overallTop5[0] ?? null
  );

  useEffect(() => {
    if (initialSelectedVillageId) {
      setSelectedId(initialSelectedVillageId);
    }
  }, [initialSelectedVillageId]);

  const selectedVillage: Village | null = useMemo(
    () => VILLAGES.find((v) => v.id === selectedId) ?? null,
    [selectedId]
  );

  const handleSelect = (v: Village) => {
    setSelectedId(v.id);
    onSelectVillage(v.id);
  };

  const toggleAllExclusions = (val: boolean) => {
    const next: Record<string, boolean> = {};
    dataset.exclusionZones.forEach((z) => {
      next[z.id] = val;
    });
    setVisibleExclusionIds(next);
  };

  const allExclusionsOn = dataset.exclusionZones.every(
    (z) => visibleExclusionIds[z.id] !== false
  );

  const legendItems = useMemo(() => {
    switch (colorMode) {
      case "composite":
        return [
          { color: "#1F6F5B", label: "≥80 Top Pick" },
          { color: "#2A8A72", label: "76–79.9 Strong" },
          { color: "#C26D3A", label: "72–75.9 Conditional" },
          { color: "#78716C", label: "<72 Niche" },
        ];
      case "resale":
        return [
          { color: "#15803D", label: "≥82 Fast Exit (3–6 mo)" },
          { color: "#1F6F5B", label: "75–81 Solid (4–10 mo)" },
          { color: "#D97706", label: "65–74 Moderate (6–15 mo)" },
          { color: "#B91C1C", label: "<65 Thin / Slow Exit" },
        ];
      case "schools":
        return [
          { color: "#0369A1", label: "≥85 Hub Access (14–23 min)" },
          { color: "#0284C7", label: "65–84 Highway Access" },
          { color: "#D97706", label: "45–64 Single-Corridor" },
          { color: "#B91C1C", label: "<45 Long Commute" },
        ];
      case "water":
        return [
          { color: "#0369A1", label: "≥75 High Resilience" },
          { color: "#0284C7", label: "68–74 Good" },
          { color: "#D97706", label: "60–67 Moderate" },
          { color: "#B91C1C", label: "<60 High Stress" },
        ];
      case "price":
        return [
          { color: "#15803D", label: "≤₹260/sq ft (Value)" },
          { color: "#1F6F5B", label: "₹261–380 (Sweet Spot)" },
          { color: "#D97706", label: "₹381–480 (Upper)" },
          { color: "#B91C1C", label: ">₹480 (Premium)" },
        ];
      case "archetype":
        return [
          { color: "#1F6F5B", label: "Hill-Valley (12)" },
          { color: "#C26D3A", label: "Fertile-Flat (6)" },
        ];
      case "jurisdiction":
        return [
          { color: "#1F6F5B", label: "Gram Panchayat (Rural 2026)" },
          { color: "#D97706", label: "UDA Expansion (70-Vill)" },
          { color: "#B91C1C", label: "UDA Fringe (90-A)" },
        ];
    }
  }, [colorMode]);

  return (
    <div className="space-y-4">
      {/* Map Controls Toolbar */}
      <div className="rounded-2xl bg-white border border-sandstone-200 p-4 shadow-card space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              Interactive Udaipur Corridor & Red-Zone GIS Map
            </h2>
            <p className="text-xs text-charcoal-500 mt-0.5">
              18 verified villages, 7 red/caution exclusion polygons (including exact 20-vertex Sajjangarh ESZ), 15 km & 30 km Surajpole rings, and Dabok RWY 08/26 flight axis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRings((s) => !s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showRings
                  ? "bg-aravalli-50 text-aravalli-800 border-aravalli-200"
                  : "bg-white text-charcoal-500 border-sandstone-300"
              }`}
            >
              15/30 km Rings
            </button>
            <button
              type="button"
              onClick={() => setShowRunwayAxis((s) => !s)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showRunwayAxis
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : "bg-white text-charcoal-500 border-sandstone-300"
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              RWY 08/26
            </button>
            <button
              type="button"
              onClick={() => setShowVetoedPins((s) => !s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showVetoedPins
                  ? "bg-veto-50 text-veto-700 border-veto-200"
                  : "bg-white text-charcoal-500 border-sandstone-300"
              }`}
            >
              13 Vetoed Pins
            </button>
            <button
              type="button"
              onClick={() => setShowLayerPanel((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-charcoal text-white hover:bg-charcoal-700 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Exclusion Layers ({Object.values(visibleExclusionIds).filter(Boolean).length}/7)
            </button>
            <select
              aria-label="Basemap style"
              value={basemap}
              onChange={(e) => setBasemap(e.target.value as BasemapStyle)}
              className="rounded-lg border border-sandstone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-charcoal"
            >
              <option value="topo">Terrain / Topo (Default)</option>
              <option value="osm">OpenStreetMap Roads</option>
              <option value="satellite">Satellite + Labels</option>
            </select>
          </div>
        </div>

        {/* Color-By Selector + Dynamic Legend */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-sandstone-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-charcoal-500 mr-1">
              Color pins by:
            </span>
            {COLOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setColorMode(m.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  colorMode === m.id
                    ? "bg-aravalli-600 text-white border-aravalli-600"
                    : "bg-sandstone-50 text-charcoal-600 border-sandstone-200 hover:bg-sandstone-100"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-wrap text-[11px] text-charcoal-600">
            {legendItems.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white shadow-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Expandable 7 Exclusion Overlay Toggles */}
        {showLayerPanel && (
          <div className="pt-3 border-t border-sandstone-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-charcoal">
                Toggle Red & Caution Exclusion Polygons (from GeoJSON)
              </span>
              <button
                type="button"
                onClick={() => toggleAllExclusions(!allExclusionsOn)}
                className="text-xs font-medium text-aravalli-700 hover:underline inline-flex items-center gap-1"
              >
                {allExclusionsOn ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide All
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show All
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {dataset.exclusionZones.map((zone) => {
                const active = visibleExclusionIds[zone.id] !== false;
                return (
                  <label
                    key={zone.id}
                    className={`flex items-start gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      active
                        ? "bg-veto-50/50 border-veto-200 text-charcoal"
                        : "bg-sandstone-50 border-sandstone-200 text-charcoal-500"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) =>
                        setVisibleExclusionIds((prev) => ({
                          ...prev,
                          [zone.id]: e.target.checked,
                        }))
                      }
                      className="mt-0.5 rounded border-sandstone-300 text-veto-600 focus:ring-veto-500"
                    />
                    <div className="min-w-0">
                      <div className="font-medium leading-snug line-clamp-2">
                        {zone.name}
                      </div>
                      <div className="text-[10px] text-charcoal-500 mt-0.5">
                        {zone.severity.replace("_", " ")} •{" "}
                        {zone.polygon_geojson.coordinates[0]?.length ?? 0} vertices
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Map + Rich Detail Side Drawer Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Map Canvas */}
        <div
          className={`${
            selectedVillage ? "lg:col-span-8" : "lg:col-span-12"
          } relative rounded-2xl overflow-hidden border border-sandstone-200 shadow-card h-[540px] lg:h-[680px] bg-sandstone-100`}
        >
          <CorridorLeafletMap
            colorMode={colorMode}
            basemap={basemap}
            visibleExclusionIds={visibleExclusionIds}
            showVetoedPins={showVetoedPins}
            showRings={showRings}
            showRunwayAxis={showRunwayAxis}
            selectedVillageId={selectedId}
            onSelectVillage={handleSelect}
          />

          {/* Quick Jump Village Strip at Bottom Left */}
          <div className="absolute bottom-3 left-3 right-3 z-[400] pointer-events-none flex justify-start">
            <div className="pointer-events-auto bg-white/95 backdrop-blur-sm border border-sandstone-200 rounded-xl px-2.5 py-2 shadow-elevated flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
              <span className="text-[11px] font-semibold text-charcoal-500 px-1 shrink-0">
                {buyerConfig.budgetUnlimited ? "Top-5 Non-Monetary:" : "Top-5:"}
              </span>
              {Array.from(evaluatedMap.values())
                .slice(0, 5)
                .map((item) => {
                  const v = item.village;
                  const active = v.id === selectedId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelect(v)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? "bg-aravalli-600 text-white"
                          : "bg-sandstone-100 text-charcoal hover:bg-sandstone-200"
                      }`}
                    >
                      #{item.liveRank} {v.name.split(" (")[0]}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Rich Detail Side Drawer */}
        {selectedVillage && (() => {
          const liveEval = evaluatedMap.get(selectedVillage.id);
          const liveRank = liveEval?.liveRank ?? selectedVillage.overallRank;
          const liveScore = liveEval?.liveScore ?? selectedVillage.compositeScore;
          return (
          <aside className="lg:col-span-4 rounded-2xl bg-white border border-sandstone-200 shadow-card flex flex-col max-h-[680px] overflow-hidden">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-sandstone-200 bg-sandstone-50/80 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-aravalli-600 text-white text-[11px] font-bold tabular-nums">
                    #{liveRank} Overall
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-sandstone-300 text-charcoal-700 text-[11px] font-medium">
                    {selectedVillage.archetype === "hill-valley"
                      ? "Hill-Valley"
                      : "Fertile-Flat"}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-aravalli-50 text-aravalli-800 border border-aravalli-200 text-[11px] font-bold tabular-nums">
                    {liveScore.toFixed(1)} / 100
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal mt-1.5 leading-snug">
                  {selectedVillage.name}
                </h3>
                <p className="text-xs text-charcoal-500">
                  {selectedVillage.corridor} • Tehsil {selectedVillage.tehsil},{" "}
                  {selectedVillage.district} •{" "}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${selectedVillage.lat},${selectedVillage.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] underline text-aravalli-700 hover:text-aravalli-800"
                    title="Open in Google Maps (free deep link)"
                  >
                    {selectedVillage.lat.toFixed(4)}, {selectedVillage.lng.toFixed(4)} ↗
                  </a>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  onSelectVillage(null);
                }}
                aria-label="Close detail drawer"
                className="p-1.5 rounded-lg text-charcoal-500 hover:text-charcoal hover:bg-sandstone-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <p className="text-charcoal-700 leading-relaxed bg-aravalli-50/40 border border-aravalli-100 rounded-xl p-3">
                {selectedVillage.summaryTakeaway}
              </p>

              {/* Normalized Rates Block */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                  Normalized Mewar Land Pricing
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Mid ₹/sq ft</div>
                    <div className="text-sm font-bold tabular-nums text-charcoal">
                      ₹{selectedVillage.rateSqftMid}
                    </div>
                    <div className="text-[10px] text-charcoal-500 tabular-nums">
                      Range ₹{selectedVillage.rateSqftLow}–₹{selectedVillage.rateSqftHigh}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Plot @ ₹1.05 Cr</div>
                    <div className="text-sm font-bold tabular-nums text-aravalli-700">
                      {formatNumber(selectedVillage.achievableSqftAt105L)} sq ft
                    </div>
                    <div className="text-[10px] text-charcoal-500 tabular-nums">
                      DLC Agri: ₹{selectedVillage.dlcAgriSqft}/sq ft
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Kachcha Bigha (17,424)</div>
                    <div className="font-semibold tabular-nums">
                      {formatLakhs(selectedVillage.ratesNormalized.kachchaBigha.mid / 100000, 1)}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Pucca Bigha (27,225)</div>
                    <div className="font-semibold tabular-nums">
                      {formatLakhs(selectedVillage.ratesNormalized.puccaBigha.mid / 100000, 1)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Water & CGWB Audit */}
              <div className="space-y-1.5 pt-2 border-t border-sandstone-100">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                  <Droplets className="w-3.5 h-3.5 text-sky-600" />
                  Hydrogeology & CGWB 2025 Audit
                </div>
                <div className="grid grid-cols-2 gap-2 tabular-nums">
                  <div className="p-2 rounded-lg bg-sky-50/70 border border-sky-200/70">
                    <div className="text-[10px] text-sky-800">May–June / 12-Mo</div>
                    <div className="font-bold text-charcoal">
                      {selectedVillage.mayJuneStressScore} /{" "}
                      {selectedVillage.twelveMonthWaterScore}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">CGWB 2025 Block</div>
                    <div className="font-semibold text-charcoal">
                      {selectedVillage.cgwbBlock} ({selectedVillage.cgwbStatus2025})
                    </div>
                  </div>
                </div>
                <div className="text-charcoal-600 space-y-1 leading-relaxed pt-1">
                  <div>
                    <strong className="text-charcoal">Borewell Depth:</strong>{" "}
                    {getBorewellDepthLabel(selectedVillage)}
                  </div>
                  <div>
                    <strong className="text-charcoal">Surface Recharge:</strong>{" "}
                    {selectedVillage.surfaceWaterRecharge}
                  </div>
                  <div>
                    <strong className="text-charcoal">Quality Risk:</strong>{" "}
                    {selectedVillage.waterQualityRisk}
                  </div>
                </div>
              </div>

              {/* Legal, ESZ & AAI Audit */}
              <div className="space-y-1.5 pt-2 border-t border-sandstone-100">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-aravalli-600" />
                  Legal, ESZ Edge & AAI Bearing
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-sandstone-100 text-charcoal-700 font-medium">
                    {formatJurisdictionBadge(selectedVillage.jurisdictionType).label}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-sandstone-100 text-charcoal-700 font-medium">
                    Sec 42 Risk: {selectedVillage.section42Risk}
                  </span>
                </div>
                <div className="text-charcoal-600 space-y-1 leading-relaxed">
                  <div>
                    <strong className="text-charcoal">Conversion Route:</strong>{" "}
                    {selectedVillage.conversionRoute}
                  </div>
                  <div className="tabular-nums">
                    <strong className="text-charcoal">Sajjangarh ESZ Edge:</strong>{" "}
                    {selectedVillage.nearestSajjangarhEszEdgeKm != null
                      ? `${selectedVillage.nearestSajjangarhEszEdgeKm} km`
                      : "Clear"}
                    {" • "}
                    <strong className="text-charcoal">Dabok Bearing:</strong>{" "}
                    {selectedVillage.dabokArpBearingDeg != null
                      ? `${selectedVillage.dabokArpBearingDeg}°`
                      : "N/A"}
                  </div>
                  <div>
                    <strong className="text-charcoal">AAI Noise Flag:</strong>{" "}
                    <span
                      className={
                        selectedVillage.aaiAirportNoiseFlag.startsWith("LOW")
                          ? "text-aravalli-700 font-medium"
                          : "text-amber-800 font-semibold"
                      }
                    >
                      {selectedVillage.aaiAirportNoiseFlag}
                    </span>
                  </div>
                  {getEnvironmentalFlags(selectedVillage).length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-charcoal-600">
                      {getEnvironmentalFlags(selectedVillage).map((f, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Connectivity & Drive Times */}
              <div className="space-y-1.5 pt-2 border-t border-sandstone-100">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                  <Car className="w-3.5 h-3.5 text-charcoal-600" />
                  Connectivity & Livability ({selectedVillage.livabilityScore10}/10)
                </div>
                <div className="grid grid-cols-2 gap-2 tabular-nums">
                  <div className="p-2 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Surajpole Center</div>
                    <div className="font-semibold">
                      {selectedVillage.roadKm} km ({selectedVillage.cityCenterMin} min)
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Dabok Airport</div>
                    <div className="font-semibold">
                      {selectedVillage.airportMin} min
                    </div>
                  </div>
                </div>
                <div className="text-charcoal-600 space-y-1 leading-relaxed text-[11px]">
                  <div>
                    <strong className="text-charcoal">Hospitals:</strong>{" "}
                    {selectedVillage.nearestHospitals}
                  </div>
                  <div>
                    <strong className="text-charcoal">Airbnb Base Net:</strong>{" "}
                    <span className="font-semibold text-aravalli-700 tabular-nums">
                      {formatInr(selectedVillage.airbnbBaseMonthlyNetInr)}/mo
                    </span>{" "}
                    ({formatInr(selectedVillage.airbnbBaseAnnualNetInr)}/yr)
                  </div>
                </div>
              </div>

              {/* Resalability & Future Exit Liquidity */}
              <div className="space-y-1.5 pt-2 border-t border-sandstone-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                    Resalability &amp; Exit Liquidity
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold tabular-nums">
                    #{selectedVillage.resaleProfile.resaleRank} •{" "}
                    {selectedVillage.resaleProfile.resaleScore}/100 (
                    {selectedVillage.resaleProfile.estimatedExitMonths})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                  <div className="p-2 rounded-lg bg-emerald-50/50 border border-emerald-200/70">
                    <div className="text-[10px] text-emerald-800">Buyer Pool / Highway</div>
                    <div className="font-semibold text-charcoal">
                      {selectedVillage.resaleProfile.subScores.buyerPoolDepth} /{" "}
                      {selectedVillage.resaleProfile.subScores.highwayVisibility}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Title Clean / Ticket Flex</div>
                    <div className="font-semibold text-charcoal">
                      {selectedVillage.resaleProfile.subScores.titleTransferability} /{" "}
                      {selectedVillage.resaleProfile.subScores.ticketFlexibility}
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-charcoal-600 leading-relaxed space-y-0.5">
                  <div>
                    <strong className="text-charcoal">Buyer Pool:</strong>{" "}
                    {selectedVillage.resaleProfile.primaryBuyerPool}
                  </div>
                  <div>
                    <strong className="text-charcoal">Exit Note:</strong>{" "}
                    {selectedVillage.resaleProfile.exitFrictionNote}
                  </div>
                </div>
              </div>

              {/* Udaipur School Availability & Nearness */}
              <div className="space-y-1.5 pt-2 border-t border-sandstone-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-charcoal-500">
                    <GraduationCap className="w-3.5 h-3.5 text-sky-700" />
                    Udaipur School Nearness
                  </span>
                  <span className="px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-bold tabular-nums">
                    #{selectedVillage.schoolProfile.schoolRank} •{" "}
                    {selectedVillage.schoolProfile.schoolScore}/100
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                  <div className="p-2 rounded-lg bg-sky-50/60 border border-sky-200/70">
                    <div className="text-[10px] text-sky-800">Nearest Top CBSE</div>
                    <div className="font-semibold text-charcoal">
                      ~{selectedVillage.schoolProfile.nearestSchoolDriveMin} min (
                      {selectedVillage.schoolProfile.nearestSchoolRoadKm} km)
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-sandstone-50 border border-sandstone-200">
                    <div className="text-[10px] text-charcoal-500">Top Schools ≤35m / ≤40m</div>
                    <div className="font-semibold text-charcoal">
                      {selectedVillage.schoolProfile.schoolsWithin35MinCount} /{" "}
                      {selectedVillage.schoolProfile.schoolsWithin40MinCount} •{" "}
                      {selectedVillage.schoolProfile.schoolBusCoverage}
                    </div>
                  </div>
                </div>
                <ul className="space-y-0.5 text-[11px] text-charcoal-600 tabular-nums">
                  {selectedVillage.schoolProfile.nearestSchoolsList.map((sc) => (
                    <li key={sc.name} className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-charcoal">
                        {sc.name}
                      </span>
                      <span className="shrink-0 text-sky-800 font-semibold">
                        ~{sc.driveMin}m ({sc.roadKm} km)
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="text-[11px] text-charcoal-500 leading-relaxed">
                  {selectedVillage.schoolProfile.commuteNote}
                </div>
              </div>

              {/* Key Red Flags */}
              {selectedVillage.keyRedFlags.length > 0 && (
                <div className="rounded-xl bg-terracotta-50 border border-terracotta-200 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-terracotta-700">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Key Red Flags & Conditions
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-terracotta-700">
                    {selectedVillage.keyRedFlags.map((flag, i) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Drawer Footer CTA */}
            <div className="p-3.5 border-t border-sandstone-200 bg-sandstone-50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onLoadInCapex(selectedVillage.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-aravalli-600 hover:bg-aravalli-700 text-white text-xs font-semibold transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                Load ₹{selectedVillage.rateSqftMid}/sq ft into CAPEX Simulator
              </button>
            </div>
          </aside>
          );
        })()}
      </div>

      {/* Quick Hint if Drawer Closed */}
      {!selectedVillage && (
        <div className="flex items-center gap-2 text-xs text-charcoal-500 px-1">
          <Compass className="w-4 h-4 text-aravalli-600" />
          <span>
            Click any of the 18 village markers on the map above to open its complete hydrogeology, legal, and Mewar pricing drawer.
          </span>
        </div>
      )}
    </div>
  );
}

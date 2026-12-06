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
  ReferenceLine,
} from "recharts";
import {
  Wind,
  Droplets,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Info,
} from "lucide-react";
import { dataset, BuyerConfig, formatNumber } from "@/lib/dataset";
import type { LayoutZone } from "@/types/farmhouse";

interface LayoutWaterTabProps {
  buyerConfig: BuyerConfig;
}

type PhaseFilter = "all" | "phase0" | "phase1" | "phase2";
type WindOverlay = "both" | "summer" | "winter" | "none";

// Mewar-refined palette harmonizing zones cleanly while keeping high visual differentiation
const ZONE_STYLES: Record<
  string,
  { fill: string; stroke: string; text: string }
> = {
  organic_farm_orchard: {
    fill: "#D8EDD8",
    stroke: "#2F7D4A",
    text: "#144526",
  },
  farm_pond_talai: {
    fill: "#BAE6FD",
    stroke: "#0284C7",
    text: "#0C4A6E",
  },
  main_house_airbnb: {
    fill: "#1E3A5F",
    stroke: "#0F2440",
    text: "#FFFFFF",
  },
  pool_deck: {
    fill: "#7DD3FC",
    stroke: "#0369A1",
    text: "#0C4A6E",
  },
  caretaker_solar_utility: {
    fill: "#FDE68A",
    stroke: "#B45309",
    text: "#78350F",
  },
  lawn_kitchen_garden: {
    fill: "#E3F5D5",
    stroke: "#4D8B31",
    text: "#224B12",
  },
  driveway_parking: {
    fill: "#E5E0D5",
    stroke: "#78716C",
    text: "#292524",
  },
  odor_greenbelt: {
    fill: "#1F6F5B",
    stroke: "#124438",
    text: "#FFFFFF",
  },
  cowshed_biogas_yard: {
    fill: "#E7C5A8",
    stroke: "#9A4A1F",
    text: "#5A250B",
  },
};

function zoneMatchesPhase(zone: LayoutZone, filter: PhaseFilter): boolean {
  if (filter === "all") return true;
  if (filter === "phase0") {
    return zone.phase.includes("Phase 0") && zone.id !== "cowshed_biogas_yard";
  }
  if (filter === "phase1") {
    return (
      zone.phase.includes("Phase 0") ||
      zone.phase.includes("Phase 1")
    ) && zone.id !== "cowshed_biogas_yard";
  }
  // phase2 shows full mature site
  return true;
}

export default function LayoutWaterTab({ buyerConfig }: LayoutWaterTabProps) {
  const layout = dataset.masterSiteLayout30k.layout;
  const zones = layout.zones;
  const gates = layout.gates as {
    id: string;
    label: string;
    x: number;
    y: number;
    edge: string;
  }[];
  const windVectors = layout.wind_vectors as {
    id: string;
    label: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    primary: boolean;
  }[];

  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    "main_house_airbnb"
  );
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
  const [windOverlay, setWindOverlay] = useState<WindOverlay>("both");

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) ?? zones[0],
    [zones, selectedZoneId]
  );

  // --- Section B: Interactive May–June Summer Water Budget ---
  // Strictly synced with hydrogeologyAndWaterBudget.summerWaterBudget.interactive_formulas
  const [cows, setCows] = useState<number>(buyerConfig.cowsCount);
  const [occupancy, setOccupancy] = useState<number>(
    buyerConfig.airbnbEnabled ? 11 : 7
  ); // 5 family + 2 caretakers (+ 4 Airbnb guests when Airbnb is On)
  const [farmSqft, setFarmSqft] = useState<number>(12500);
  const [lawnSqft, setLawnSqft] = useState<number>(2000);
  const [poolSqft, setPoolSqft] = useState<number>(375);
  const [usePoolCover, setUsePoolCover] = useState<boolean>(true);
  const [useGreywater, setUseGreywater] = useState<boolean>(true);

  useEffect(() => {
    setCows(buyerConfig.cowsCount);
    setOccupancy(buyerConfig.airbnbEnabled ? 11 : 7);
  }, [buyerConfig.cowsCount, buyerConfig.airbnbEnabled]);

  const waterModel = useMemo(() => {
    // Keep exact canonical weighting: 2 caretakers @ 100L, up to 5 family @ 135L, remaining Airbnb guests @ 175L
    const caretakers = 2;
    const familyPeople = Math.min(5, Math.max(2, occupancy - caretakers - Math.min(4, Math.max(0, occupancy - 7))));
    const airbnbGuests = Math.max(0, occupancy - caretakers - familyPeople);

    const familyCaretakerLpd = familyPeople * 135 + caretakers * 100;
    const airbnbLpd = airbnbGuests * 175;
    const cowshedLpd = cows * 75;
    const farmDripLpd = Math.round(farmSqft * 0.32);
    const lawnLpd = Math.round(lawnSqft * 0.42);
    const poolLpd = Math.round(
      poolSqft * 0.092903 * 10.5 * (usePoolCover ? 0.4 : 1.0) + 85
    );

    const grossDemandLpd =
      familyCaretakerLpd +
      airbnbLpd +
      cowshedLpd +
      farmDripLpd +
      lawnLpd +
      poolLpd;

    const greywaterOffsetLpd = useGreywater
      ? Math.round(
          Math.min(
            0.65 * (familyCaretakerLpd + airbnbLpd),
            lawnLpd + 0.25 * farmDripLpd
          )
        )
      : 0;

    const netFreshLpd = grossDemandLpd - greywaterOffsetLpd;
    const sixtyDayFreshKl = (netFreshLpd * 60) / 1000;

    // Canonical 13.0m x 11.0m x 3.5m HDPE talai net usable = 184,567 L
    const talaiNetLiters = 184567;
    const talaiBackupDays =
      farmDripLpd + cowshedLpd > 0
        ? talaiNetLiters / (farmDripLpd + cowshedLpd)
        : 99;

    const chartData = [
      { name: "Farm Drip", lpd: farmDripLpd, color: "#1F6F5B" },
      { name: "Family+Staff", lpd: familyCaretakerLpd, color: "#1E3A5F" },
      { name: "Lawn", lpd: lawnLpd, color: "#4D8B31" },
      { name: "Airbnb Wing", lpd: airbnbLpd, color: "#0284C7" },
      { name: "Cowshed", lpd: cowshedLpd, color: "#C26D3A" },
      { name: "Pool Top-up", lpd: poolLpd, color: "#0EA5E9" },
    ];

    const sustainabilityStatus =
      netFreshLpd <= 6500
        ? {
            label: "SAFE in Critical Valley-Floor Borewell (12k–25k L/day) + Lined Talai",
            tone: "sage" as const,
          }
        : netFreshLpd <= 8000
        ? {
            label: "TIGHT in Over-Exploited Plains (5k–9k L/day) — Mandatory HDPE Talai + Recharge",
            tone: "amber" as const,
          }
        : {
            label: "HIGH STRESS — Exceeds OE Plain dry-season bore yield; enable pool cover & greywater!",
            tone: "veto" as const,
          };

    return {
      familyPeople,
      caretakers,
      airbnbGuests,
      familyCaretakerLpd,
      airbnbLpd,
      cowshedLpd,
      farmDripLpd,
      lawnLpd,
      poolLpd,
      grossDemandLpd,
      greywaterOffsetLpd,
      netFreshLpd,
      sixtyDayFreshKl,
      talaiBackupDays,
      chartData,
      sustainabilityStatus,
    };
  }, [cows, occupancy, farmSqft, lawnSqft, poolSqft, usePoolCover, useGreywater]);

  const applyWaterPreset = (preset: "phase1" | "lean5" | "balanced8" | "stress10") => {
    if (preset === "phase1") {
      setCows(0);
      setOccupancy(11);
      setFarmSqft(12500);
      setLawnSqft(2000);
      setPoolSqft(375);
      setUsePoolCover(true);
      setUseGreywater(true);
    } else if (preset === "lean5") {
      setCows(5);
      setOccupancy(9);
      setFarmSqft(10000);
      setLawnSqft(1500);
      setPoolSqft(320);
      setUsePoolCover(true);
      setUseGreywater(true);
    } else if (preset === "balanced8") {
      setCows(8);
      setOccupancy(11);
      setFarmSqft(12500);
      setLawnSqft(2000);
      setPoolSqft(375);
      setUsePoolCover(true);
      setUseGreywater(true);
    } else {
      setCows(10);
      setOccupancy(11);
      setFarmSqft(15000);
      setLawnSqft(2500);
      setPoolSqft(450);
      setUsePoolCover(false);
      setUseGreywater(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION A: ZERO-DISTORTION 30,000 SQ FT INTERACTIVE SVG MASTER PLAN */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              A. Proportional 30,000 sq ft Wind-Aware Master Plan (200 ft × 150 ft)
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Exact 9-zone non-overlapping architectural grid from canonical data. Main house & Airbnb sit upwind (West); reserved E/SE cowshed & biogas sit downwind behind a Year-1 20 ft Bamboo/Neem bio-filter greenbelt.
            </p>
          </div>

          {/* Live Statutory Compliance Badges */}
          <div className="flex flex-wrap gap-2 shrink-0 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-aravalli-50 border border-aravalli-200 text-aravalli-800 font-semibold tabular-nums">
              <ShieldCheck className="w-4 h-4 text-aravalli-600" />
              UDA Covered: 3,000 / 3,000 sq ft (10.0% exact)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sandstone-100 border border-sandstone-300 text-charcoal font-semibold tabular-nums">
              <CheckCircle2 className="w-4 h-4 text-aravalli-600" />
              Rural Rules 2026: 7,770 / 10,764 sq ft (≤1,000 m²)
            </span>
          </div>
        </div>

        {/* Phase & Wind-Rose Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-sandstone-100 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 font-medium text-charcoal-500 mr-1">
              <Layers className="w-3.5 h-3.5" />
              Phasing View:
            </span>
            {(
              [
                { id: "all", label: "Full Master Plan (9 Zones)" },
                { id: "phase0", label: "Phase 0 (Land + Talai + Greenbelt)" },
                { id: "phase1", label: "Phase 1 (+ House & Airbnb)" },
                { id: "phase2", label: "Phase 2 Yrs 3–5 (+ Pool & Cowshed)" },
              ] as { id: PhaseFilter; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPhaseFilter(p.id)}
                className={`px-2.5 py-1.5 rounded-lg font-medium border transition-colors ${
                  phaseFilter === p.id
                    ? "bg-aravalli-600 text-white border-aravalli-600"
                    : "bg-sandstone-50 text-charcoal-700 border-sandstone-200 hover:bg-sandstone-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 font-medium text-charcoal-500 mr-1">
              <Wind className="w-3.5 h-3.5" />
              Wind Rose:
            </span>
            {(
              [
                { id: "both", label: "Both Seasons" },
                { id: "summer", label: "Summer/Monsoon (W/SW→E)" },
                { id: "winter", label: "Winter (E/NE→W)" },
                { id: "none", label: "Off" },
              ] as { id: WindOverlay; label: string }[]
            ).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWindOverlay(w.id)}
                className={`px-2.5 py-1 rounded-lg font-medium border transition-colors ${
                  windOverlay === w.id
                    ? "bg-charcoal text-white border-charcoal"
                    : "bg-white text-charcoal-600 border-sandstone-300 hover:bg-sandstone-50"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Master Plan + Interactive Zone Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Proportional 200x150 ft SVG Canvas (zero distortion: x*2, y*1.5) */}
          <div className="lg:col-span-8 rounded-2xl bg-sandstone-50 border border-sandstone-200 p-4 sm:p-5">
            <div className="flex items-center justify-between text-[11px] font-medium text-charcoal-500 mb-2">
              <span>WEST (Upwind • Residence &amp; Views)</span>
              <span className="font-bold text-charcoal">NORTH ↑ (200 ft Width)</span>
              <span>EAST (Downwind • Reserved Cowshed)</span>
            </div>

            <div className="w-full overflow-hidden rounded-xl border-2 border-charcoal/80 bg-white shadow-sm">
              <svg
                viewBox="0 0 200 150"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Proportional 30,000 sq ft Udaipur Farmhouse Master Layout"
              >
                <defs>
                  <marker
                    id="arrow-summer"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
                  </marker>
                  <marker
                    id="arrow-winter"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
                  </marker>
                </defs>

                {/* Render all 9 exact non-overlapping zones */}
                {zones.map((z) => {
                  const style = ZONE_STYLES[z.id] ?? {
                    fill: z.color,
                    stroke: "#1C2421",
                    text: "#1C2421",
                  };
                  const x = z.x * 2;
                  const y = z.y * 1.5;
                  const w = z.w * 2;
                  const h = z.h * 1.5;
                  const activeInPhase = zoneMatchesPhase(z, phaseFilter);
                  const isSelected = z.id === selectedZoneId;
                  const isVerticalNarrow = w <= 24;

                  return (
                    <g
                      key={z.id}
                      onClick={() => setSelectedZoneId(z.id)}
                      onMouseEnter={() => setSelectedZoneId(z.id)}
                      className="cursor-pointer transition-opacity duration-200"
                      style={{ opacity: activeInPhase ? 1 : 0.25 }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill={style.fill}
                        stroke={isSelected ? "#1C2421" : style.stroke}
                        strokeWidth={isSelected ? 1.5 : 0.6}
                      />
                      {/* Dashed overlay when cowshed is viewed in Phase 0/1 to highlight Years 3-5 reservation */}
                      {z.id === "cowshed_biogas_yard" &&
                        (phaseFilter === "phase0" || phaseFilter === "phase1") && (
                          <rect
                            x={x + 1}
                            y={y + 1}
                            width={w - 2}
                            height={h - 2}
                            fill="none"
                            stroke="#9A4A1F"
                            strokeWidth={0.8}
                            strokeDasharray="3 2"
                          />
                        )}
                      {isVerticalNarrow ? (
                        <text
                          x={x + w / 2}
                          y={y + h / 2}
                          fill={style.text}
                          fontSize="4.2"
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(-90 ${x + w / 2} ${y + h / 2})`}
                        >
                          Yr-1 Greenbelt ({formatNumber(z.area_sqft)} sq ft)
                        </text>
                      ) : (
                        <>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 - 2.4}
                            fill={style.text}
                            fontSize={w < 35 ? "4.0" : "4.8"}
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {z.id === "organic_farm_orchard"
                              ? "Organic Farm & Drip Orchard"
                              : z.id === "farm_pond_talai"
                              ? "HDPE Talai (13×11m)"
                              : z.id === "main_house_airbnb"
                              ? "Main House + 2-Key Airbnb"
                              : z.id === "pool_deck"
                              ? "Pool + Deck"
                              : z.id === "caretaker_solar_utility"
                              ? "Caretaker + Solar"
                              : z.id === "lawn_kitchen_garden"
                              ? "Front Lawn & Kitchen Garden"
                              : z.id === "driveway_parking"
                              ? "Driveway, 4-Car Parking & South Buffer"
                              : "Reserved Cowshed + Biogas"}
                          </text>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 + 3.4}
                            fill={style.text}
                            fontSize={w < 35 ? "3.5" : "4.0"}
                            fontWeight="500"
                            opacity={0.9}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {formatNumber(z.area_sqft)} sq ft ({z.pct_of_plot}%)
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Wind Rose Vectors */}
                {windVectors.map((wv) => {
                  const show =
                    windOverlay === "both" ||
                    (windOverlay === "summer" && wv.primary) ||
                    (windOverlay === "winter" && !wv.primary);
                  if (!show) return null;
                  const strokeColor = wv.primary ? "#D97706" : "#0284C7";
                  return (
                    <g key={wv.id} pointerEvents="none">
                      <line
                        x1={wv.x1 * 2}
                        y1={wv.y1 * 1.5}
                        x2={wv.x2 * 2}
                        y2={wv.y2 * 1.5}
                        stroke={strokeColor}
                        strokeWidth={wv.primary ? 2.2 : 1.6}
                        strokeDasharray={wv.primary ? undefined : "3 2"}
                        markerEnd={
                          wv.primary
                            ? "url(#arrow-summer)"
                            : "url(#arrow-winter)"
                        }
                      />
                    </g>
                  );
                })}

                {/* Main SW Gate & Separate SE Service Gate */}
                {gates.map((g) => (
                  <g key={g.id} pointerEvents="none">
                    <rect
                      x={g.x * 2 - 12}
                      y={g.y * 1.5 - 4.5}
                      width={24}
                      height={4.5}
                      rx={1}
                      fill={g.id === "main_gate" ? "#1C2421" : "#92400E"}
                    />
                    <text
                      x={g.x * 2}
                      y={g.y * 1.5 - 2}
                      fill="#FFFFFF"
                      fontSize="2.8"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {g.id === "main_gate" ? "MAIN GATE" : "SERVICE GATE"}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-charcoal-600 mt-2.5">
              <span>SOUTH: ≥30 ft Recorded Katan Rasta Approach Road</span>
              <span className="inline-flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-amber-600 inline-block" />
                  Summer/Monsoon (W/SW→E, 7 mos)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-sky-600 inline-block border-t border-dashed" />
                  Winter (E/NE→W, mild)
                </span>
              </span>
            </div>
          </div>

          {/* Zone Inspector Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            {selectedZone && (
              <div className="rounded-2xl bg-sandstone-50 border border-sandstone-200 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-aravalli-600 text-white text-[11px] font-semibold">
                    {selectedZone.phase}
                  </span>
                  <span className="text-xs font-bold text-charcoal tabular-nums">
                    {formatNumber(selectedZone.area_sqft)} sq ft ({selectedZone.pct_of_plot}%)
                  </span>
                </div>
                <h3 className="font-serif text-base font-semibold text-charcoal leading-snug">
                  {selectedZone.label}
                </h3>
                <div className="space-y-1.5 text-xs text-charcoal-700">
                  <div>
                    <strong className="text-charcoal">Dimensions:</strong>{" "}
                    <span className="tabular-nums">
                      {selectedZone.w * 2} ft × {selectedZone.h * 1.5} ft
                    </span>
                  </div>
                  <div>
                    <strong className="text-charcoal">Wind Micro-Zone:</strong>{" "}
                    {selectedZone.wind_zone}
                  </div>
                  <div>
                    <strong className="text-charcoal">Rural Rules 2026 Status:</strong>{" "}
                    <span className="font-medium text-aravalli-800">
                      {selectedZone.rural_2026_status}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-charcoal-600 leading-relaxed pt-2 border-t border-sandstone-200">
                  {selectedZone.notes}
                </p>
              </div>
            )}

            {/* Quick Zone List */}
            <div className="rounded-xl bg-white border border-sandstone-200 p-3.5 space-y-1.5 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-500 pb-1">
                All 9 Zones (Exact 30,000 sq ft Sum)
              </div>
              {zones.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left transition-colors ${
                    z.id === selectedZoneId
                      ? "bg-aravalli-50 text-aravalli-900 font-semibold"
                      : "hover:bg-sandstone-50 text-charcoal-700"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/15"
                      style={{
                        backgroundColor: ZONE_STYLES[z.id]?.fill ?? z.color,
                      }}
                    />
                    <span className="truncate">{z.label.split(" (")[0]}</span>
                  </span>
                  <span className="tabular-nums shrink-0 text-[11px] font-medium">
                    {formatNumber(z.area_sqft)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: INTERACTIVE MAY–JUNE SUMMER WATER BUDGET & TALAI RESILIENCE */}
      <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              B. May–June Peak Summer Water Budget &amp; HDPE <em>Talai</em> Resilience
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
              Calibrated for 42–44°C Udaipur summer stress &amp; NIH Roorkee peak open-water evaporation (10.5–10.77 mm/day). Defaults to Years 1–3 (0 cows) with one-click toggle to Phase 2 (8 cows).
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "phase1" as const, label: "Yrs 1–3 (0 Cows Default)" },
              { id: "lean5" as const, label: "Lean (5 Cows)" },
              { id: "balanced8" as const, label: "Phase 2 (8 Cows)" },
              { id: "stress10" as const, label: "Stress (10 Cows Uncovered)" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyWaterPreset(p.id)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-sandstone-50 hover:bg-sandstone-100 border border-sandstone-300 text-charcoal"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Water KPI Gauges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
          <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              Gross Summer Demand
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1">
              {formatNumber(waterModel.grossDemandLpd)} L/day
            </div>
            <div className="text-[11px] text-aravalli-700 font-medium mt-0.5">
              Greywater offset: -{formatNumber(waterModel.greywaterOffsetLpd)} L/day
            </div>
          </div>

          <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-sky-900 font-medium">
              Net Fresh Borewell Demand
            </div>
            <div className="text-xl sm:text-2xl font-bold text-sky-900 mt-1">
              {formatNumber(waterModel.netFreshLpd)} L/day
            </div>
            <div className="text-[11px] text-sky-800 mt-0.5">
              60-day May–Jun total: {waterModel.sixtyDayFreshKl.toFixed(1)} kL
            </div>
          </div>

          <div className="rounded-xl bg-aravalli-600 text-white border border-aravalli-700 p-4">
            <div className="text-[11px] uppercase tracking-wider text-aravalli-100 font-medium">
              HDPE Talai Backup Days
            </div>
            <div className="text-xl sm:text-2xl font-bold mt-1">
              {waterModel.talaiBackupDays.toFixed(1)} days
            </div>
            <div className="text-[11px] text-aravalli-100 mt-0.5">
              13×11×3.5m (184,567 L net usable)
            </div>
          </div>

          <div className="rounded-xl bg-white border border-sandstone-200 p-4">
            <div className="text-[11px] uppercase tracking-wider text-charcoal-500 font-medium">
              Monsoon Harvest (625 mm)
            </div>
            <div className="text-xl sm:text-2xl font-bold text-charcoal mt-1">
              7.14L L/yr
            </div>
            <div className="text-[11px] text-charcoal-500 mt-0.5">
              Drought year (450 mm): 5.14L L/yr
            </div>
          </div>
        </div>

        {/* Borewell Sustainability Banner */}
        <div
          className={`rounded-xl p-3.5 border text-xs flex items-center gap-2.5 ${
            waterModel.sustainabilityStatus.tone === "sage"
              ? "bg-aravalli-50 border-aravalli-200 text-aravalli-900"
              : waterModel.sustainabilityStatus.tone === "amber"
              ? "bg-amber-50 border-amber-300 text-amber-950"
              : "bg-veto-50 border-veto-200 text-veto-800"
          }`}
        >
          {waterModel.sustainabilityStatus.tone === "sage" ? (
            <Droplets className="w-4 h-4 text-aravalli-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <div>
            <strong>CGWB Borewell Sustainability Check:</strong>{" "}
            {waterModel.sustainabilityStatus.label}
          </div>
        </div>

        {/* Sliders + Demand Breakdown Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3.5 text-xs">
            {/* Cows Slider */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-1.5">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Number of Cows (75 L/cow/day)</span>
                <span className="text-aravalli-700">
                  {cows} cows ({formatNumber(waterModel.cowshedLpd)} L/day)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={cows}
                onChange={(e) => setCows(Number(e.target.value))}
                className="w-full mewar-slider"
              />
              <div className="flex justify-between text-[10px] text-charcoal-500">
                <span>0 (Years 1–3 Default)</span>
                <span>8 (Phase 2)</span>
                <span>10 Max</span>
              </div>
            </div>

            {/* Occupancy Slider */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-1.5">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Total Occupancy (Family + Staff + Airbnb)</span>
                <span className="text-aravalli-700">
                  {occupancy} people ({formatNumber(waterModel.familyCaretakerLpd + waterModel.airbnbLpd)} L/day)
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={12}
                step={1}
                value={occupancy}
                onChange={(e) => setOccupancy(Number(e.target.value))}
                className="w-full mewar-slider"
              />
              <div className="text-[10px] text-charcoal-500 tabular-nums">
                Split: {waterModel.familyPeople} family + {waterModel.caretakers} caretakers +{" "}
                {waterModel.airbnbGuests} Airbnb guests
              </div>
            </div>

            {/* Drip Farm Area Slider */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-1.5">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Mulched Drip Farm &amp; Orchard (0.32 L/sq ft)</span>
                <span className="text-aravalli-700">
                  {formatNumber(farmSqft)} sq ft ({formatNumber(waterModel.farmDripLpd)} L/day)
                </span>
              </div>
              <input
                type="range"
                min={6000}
                max={16000}
                step={500}
                value={farmSqft}
                onChange={(e) => setFarmSqft(Number(e.target.value))}
                className="w-full mewar-slider"
              />
            </div>

            {/* Lawn Slider */}
            <div className="rounded-xl bg-sandstone-50 border border-sandstone-200 p-3.5 space-y-1.5">
              <div className="flex justify-between font-semibold text-charcoal tabular-nums">
                <span>Ornamental Lawn (0.42 L/sq ft)</span>
                <span className="text-aravalli-700">
                  {formatNumber(lawnSqft)} sq ft ({formatNumber(waterModel.lawnLpd)} L/day)
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={3000}
                step={250}
                value={lawnSqft}
                onChange={(e) => setLawnSqft(Number(e.target.value))}
                className="w-full mewar-slider"
              />
            </div>

            {/* Toggles: Pool Cover & Reed-Bed Greywater */}
            <div className="rounded-xl bg-aravalli-50/60 border border-aravalli-200 p-3.5 space-y-2.5">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={usePoolCover}
                  onChange={(e) => setUsePoolCover(e.target.checked)}
                  className="mt-0.5 rounded border-aravalli-400 text-aravalli-600"
                />
                <span className="text-[11px] text-charcoal-800 leading-snug">
                  <strong>Thermal Pool Cover ON</strong> (Cuts May 10.5–10.77 mm/day evaporation by 60% →{" "}
                  <span className="tabular-nums font-semibold">
                    {waterModel.poolLpd} L/day
                  </span>{" "}
                  incl. backwash)
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useGreywater}
                  onChange={(e) => setUseGreywater(e.target.checked)}
                  className="mt-0.5 rounded border-aravalli-400 text-aravalli-600"
                />
                <span className="text-[11px] text-charcoal-800 leading-snug">
                  <strong>Reed-Bed Greywater Recycling ON</strong> (Recovers{" "}
                  <span className="tabular-nums font-semibold">
                    -{formatNumber(waterModel.greywaterOffsetLpd)} L/day
                  </span>{" "}
                  from baths/laundry to irrigate lawn &amp; orchard)
                </span>
              </label>
            </div>
          </div>

          {/* Demand Breakdown Recharts Visualization */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl bg-sandstone-50/70 border border-sandstone-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Daily May–June Demand by End-Use (Liters/Day)
                </h3>
                <span className="text-xs font-bold text-charcoal tabular-nums">
                  Net Fresh: {formatNumber(waterModel.netFreshLpd)} L/day
                </span>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={waterModel.chartData}
                    margin={{ top: 10, right: 16, left: 6, bottom: 5 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "#1C2421" }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#47554F" }}
                      tickFormatter={(v) => `${v}L`}
                    />
                    <Tooltip
                      formatter={(val: number) => [
                        `${formatNumber(val)} L/day`,
                        "Peak Summer Use",
                      ]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E6DFD1",
                        fontSize: "12px",
                      }}
                    />
                    <ReferenceLine
                      y={3000}
                      stroke="#B91C1C"
                      strokeDasharray="4 4"
                      label={{
                        value: "Ridge Borewell Fail Ceiling (3k L/d)",
                        position: "insideTopRight",
                        fill: "#B91C1C",
                        fontSize: 10,
                      }}
                    />
                    <Bar dataKey="lpd" radius={[6, 6, 0, 0]} barSize={36}>
                      {waterModel.chartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-sandstone-200 p-3.5 text-xs text-charcoal-600 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-aravalli-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="text-charcoal">Mandatory Pre-Purchase Pump Test:</strong>{" "}
                Demand a 4-hour continuous May/pre-monsoon yield test demonstrating{" "}
                <strong className="text-charcoal">≥1.0 LPS (~3,600 L/hr → 10,000–14,000 L/day)</strong>{" "}
                with &lt;50% recovery lag, paired with a 30,000 L rooftop potable cistern (6–8 months zero-fluoride drinking water) and the 13m×11m×3.5m HDPE-lined <em>talai</em>.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import rawDataset from "@data/udaipur-farmhouse-data.json";
import type {
  ScoringCriterionKey,
  ScoringWeights,
  UdaipurFarmhouseDataset,
  Village,
} from "@/types/farmhouse";

// Single canonical source of truth imported directly from data/udaipur-farmhouse-data.json
export const dataset = rawDataset as unknown as UdaipurFarmhouseDataset;

export const VILLAGES: Village[] = dataset.villages;
export const TOP_5_VILLAGES: Village[] = dataset.topPicks.overallTop5
  .map((id) => VILLAGES.find((v) => v.id === id))
  .filter((v): v is Village => Boolean(v));

export const DEFAULT_WEIGHTS: ScoringWeights = dataset.scoringConfig.defaultWeights;

export const SCORING_PRESETS: {
  id: string;
  label: string;
  description: string;
  weights: ScoringWeights;
}[] = [
  {
    id: "balanced",
    label: "Balanced Default",
    description: "Canonical research weights: Water 30%, Legal 22%, Budget 18%, Livability 12%, Airbnb 10%, Soil 8%",
    weights: { ...DEFAULT_WEIGHTS },
  },
  {
    id: "water-farming",
    label: "Water-First Farming",
    description: "Prioritizes pre-monsoon water security, soil depth & generous acreage for dairy/organic farm",
    weights: {
      waterSecurity: 40,
      legalClarity: 20,
      budgetValue: 16,
      livabilityConnectivity: 8,
      airbnbScenicAppeal: 4,
      soilFarmingSuitability: 12,
    },
  },
  {
    id: "airbnb-retreat",
    label: "Airbnb & Weekend Retreat",
    description: "Prioritizes Aravalli valley scenery, hospitality ADR halo, highway access & clean title",
    weights: {
      waterSecurity: 24,
      legalClarity: 22,
      budgetValue: 14,
      livabilityConnectivity: 16,
      airbnbScenicAppeal: 20,
      soilFarmingSuitability: 4,
    },
  },
];

export function getEnvironmentalFlags(v: Village): string[] {
  const raw = v.environmentalAaiFlags as unknown;
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item));
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    return [raw];
  }
  return [];
}

export function getBorewellDepthLabel(v: Village): string {
  const raw = v.borewellDepthFt;
  if (typeof raw === "string") return raw;
  return JSON.stringify(raw);
}

export function computeWeightedScore(
  village: Village,
  weights: ScoringWeights
): number {
  const keys = Object.keys(weights) as ScoringCriterionKey[];
  const totalWeight = keys.reduce((sum, k) => sum + Math.max(0, weights[k]), 0);
  if (totalWeight <= 0) return village.compositeScore;

  const weighted = keys.reduce((sum, k) => {
    const score = village.scores[k] ?? 0;
    return sum + score * (Math.max(0, weights[k]) / totalWeight);
  }, 0);
  return Math.round(weighted * 10) / 10;
}

export interface RankedVillage {
  village: Village;
  liveScore: number;
  liveRank: number;
  rankDelta: number; // positive = moved UP in rank (e.g. from #4 to #2 => +2)
}

export function rankVillagesByWeights(weights: ScoringWeights): RankedVillage[] {
  const withScores = VILLAGES.map((village) => ({
    village,
    liveScore: computeWeightedScore(village, weights),
  }));

  withScores.sort((a, b) => {
    if (b.liveScore !== a.liveScore) return b.liveScore - a.liveScore;
    return a.village.overallRank - b.village.overallRank;
  });

  return withScores.map((item, idx) => {
    const liveRank = idx + 1;
    return {
      village: item.village,
      liveScore: item.liveScore,
      liveRank,
      rankDelta: item.village.overallRank - liveRank,
    };
  });
}

export function formatInr(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.round(Math.abs(amount));
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
}

export function formatLakhs(lakhs: number, decimals = 2): string {
  const sign = lakhs < 0 ? "-" : "";
  return `${sign}₹${Math.abs(lakhs).toFixed(decimals)}L`;
}

export function formatCrores(inr: number, decimals = 2): string {
  const sign = inr < 0 ? "-" : "";
  const cr = Math.abs(inr) / 10_000_000;
  return `${sign}₹${cr.toFixed(decimals)} Cr`;
}

export function formatNumber(n: number, decimals = 0): string {
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatArchetypeLabel(archetype: Village["archetype"]): string {
  return archetype === "hill-valley" ? "Hill-Valley" : "Fertile-Flat";
}

export function formatJurisdictionBadge(j: Village["jurisdictionType"]): {
  label: string;
  tone: "sage" | "amber" | "terracotta";
} {
  if (j === "gram-panchayat") {
    return { label: "Gram Panchayat (Rural 2026)", tone: "sage" };
  }
  if (j === "uda-expansion") {
    return { label: "UDA Expansion (70-Vill)", tone: "amber" };
  }
  return { label: "UDA Fringe (90-A)", tone: "terracotta" };
}

export function exportRankedVillagesToCsv(
  ranked: RankedVillage[],
  weights: ScoringWeights
): string {
  const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 100;
  const norm = (k: ScoringCriterionKey) =>
    ((weights[k] / totalW) * 100).toFixed(1);

  const headers = [
    "Live Rank",
    "Canonical Rank",
    "Rank Delta",
    "Village",
    "Corridor",
    "Archetype",
    "Tehsil",
    "District",
    "Live Composite Score",
    `Water Score (wt ${norm("waterSecurity")}%)`,
    `Legal Score (wt ${norm("legalClarity")}%)`,
    `Budget Score (wt ${norm("budgetValue")}%)`,
    `Livability Score (wt ${norm("livabilityConnectivity")}%)`,
    `Airbnb Score (wt ${norm("airbnbScenicAppeal")}%)`,
    `Soil Score (wt ${norm("soilFarmingSuitability")}%)`,
    "May-June Water",
    "12-Mo Water",
    "CGWB 2025 Status",
    "Jurisdiction",
    "Rate Low (INR/sqft)",
    "Rate Mid (INR/sqft)",
    "Rate High (INR/sqft)",
    "Kachcha Bigha Mid (17424 sqft INR)",
    "Pucca Bigha Mid (27225 sqft INR)",
    "Acre Mid (43560 sqft INR)",
    "Achievable SqFt @ 1.05Cr",
    "Road Distance (km)",
    "Airbnb Base Net Monthly (INR)",
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = ranked.map((r) => {
    const v = r.village;
    return [
      r.liveRank,
      v.overallRank,
      r.rankDelta > 0 ? `+${r.rankDelta}` : r.rankDelta,
      v.name,
      v.corridor,
      formatArchetypeLabel(v.archetype),
      v.tehsil,
      v.district,
      r.liveScore.toFixed(1),
      v.scores.waterSecurity,
      v.scores.legalClarity,
      v.scores.budgetValue,
      v.scores.livabilityConnectivity,
      v.scores.airbnbScenicAppeal,
      v.scores.soilFarmingSuitability,
      v.mayJuneStressScore,
      v.twelveMonthWaterScore,
      v.cgwbStatus2025,
      v.authorityStatus,
      v.rateSqftLow,
      v.rateSqftMid,
      v.rateSqftHigh,
      v.ratesNormalized.kachchaBigha.mid,
      v.ratesNormalized.puccaBigha.mid,
      v.ratesNormalized.acre.mid,
      v.achievableSqftAt105L,
      v.roadKm,
      v.airbnbBaseMonthlyNetInr,
    ]
      .map(escapeCsv)
      .join(",");
  });

  return [headers.map(escapeCsv).join(","), ...rows].join("\n");
}

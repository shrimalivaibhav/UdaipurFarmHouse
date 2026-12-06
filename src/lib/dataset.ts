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

export const NON_MONETARY_WEIGHTS: ScoringWeights = {
  waterSecurity: 36,
  legalClarity: 27,
  budgetValue: 0,
  livabilityConnectivity: 15,
  airbnbScenicAppeal: 12,
  soilFarmingSuitability: 10,
};

export interface BuyerConfig {
  budgetUnlimited: boolean;
  totalBudgetLakhs: number; // e.g., 150 = ₹1.50 Cr
  targetSqft: number; // e.g., 30000 sq ft
  airbnbEnabled: boolean; // true = Integrated 2-Key Wing, false = Private Residence Only
  cowsCount: 0 | 5 | 8 | 10; // default 0 (Deferred Years 3–5)
}

export const DEFAULT_BUYER_CONFIG: BuyerConfig = {
  budgetUnlimited: false,
  totalBudgetLakhs: 150,
  targetSqft: 30000,
  airbnbEnabled: true,
  cowsCount: 0,
};

export function isDefaultBuyerConfig(config: BuyerConfig): boolean {
  return (
    config.budgetUnlimited === DEFAULT_BUYER_CONFIG.budgetUnlimited &&
    config.totalBudgetLakhs === DEFAULT_BUYER_CONFIG.totalBudgetLakhs &&
    config.targetSqft === DEFAULT_BUYER_CONFIG.targetSqft &&
    config.airbnbEnabled === DEFAULT_BUYER_CONFIG.airbnbEnabled &&
    config.cowsCount === DEFAULT_BUYER_CONFIG.cowsCount
  );
}

export function getEffectiveWeightsForConfig(config: BuyerConfig): ScoringWeights {
  if (!config.budgetUnlimited && config.airbnbEnabled) {
    return { ...DEFAULT_WEIGHTS };
  }
  if (config.budgetUnlimited && config.airbnbEnabled) {
    return { ...NON_MONETARY_WEIGHTS };
  }
  if (!config.budgetUnlimited && !config.airbnbEnabled) {
    return {
      waterSecurity: 32,
      legalClarity: 24,
      budgetValue: 18,
      livabilityConnectivity: 13,
      airbnbScenicAppeal: 3,
      soilFarmingSuitability: 10,
    };
  }
  // Money-No-Object + Private Residence Only (Zero Budget & Minimal Airbnb Bias)
  return {
    waterSecurity: 39,
    legalClarity: 29,
    budgetValue: 0,
    livabilityConnectivity: 16,
    airbnbScenicAppeal: 4,
    soilFarmingSuitability: 12,
  };
}

export function getEffectiveLandBudgetLakhs(config: BuyerConfig): {
  setupReserveLakhs: number;
  targetLandLakhs: number;
  maxLandLakhs: number;
} {
  if (config.budgetUnlimited) {
    return {
      setupReserveLakhs: config.cowsCount === 0 ? 41.13 : 43.5,
      targetLandLakhs: Infinity,
      maxLandLakhs: Infinity,
    };
  }
  // Exact canonical baseline when at ₹150L and 30,000 sq ft
  if (config.totalBudgetLakhs === 150 && config.targetSqft === 30000) {
    return {
      setupReserveLakhs: config.cowsCount === 0 ? 41.13 : 43.5,
      targetLandLakhs: 105,
      maxLandLakhs: 115,
    };
  }
  const baseSetup = config.cowsCount === 0 ? 41.13 : 43.5;
  const plotScaleDelta =
    (Math.sqrt(Math.max(10000, config.targetSqft) / 30000) - 1) * 5.0;
  const setupReserveLakhs = Number(
    Math.min(config.totalBudgetLakhs * 0.35, Math.max(25, baseSetup + plotScaleDelta)).toFixed(2)
  );
  const targetLandLakhs = Math.max(10, Number((config.totalBudgetLakhs - setupReserveLakhs).toFixed(2)));
  const maxLandLakhs = Number((targetLandLakhs * 1.08).toFixed(2));
  return { setupReserveLakhs, targetLandLakhs, maxLandLakhs };
}

export function computeDynamicBudgetScore(
  village: Village,
  config: BuyerConfig
): number {
  if (config.budgetUnlimited) return 100;
  if (config.totalBudgetLakhs === 150 && config.targetSqft === 30000) {
    return village.scores.budgetValue;
  }
  const { targetLandLakhs, maxLandLakhs } = getEffectiveLandBudgetLakhs(config);
  const achievableSqft = (targetLandLakhs * 100_000) / village.rateSqftMid;
  const maxAchievableSqft = (maxLandLakhs * 100_000) / village.rateSqftMid;
  const ratio = achievableSqft / Math.max(1, config.targetSqft);

  let base: number;
  if (ratio >= 1.15) base = 94;
  else if (ratio >= 0.95) base = 90;
  else if (ratio >= 0.85) base = 82;
  else if (ratio >= 0.72) base = 70;
  else if (ratio >= 0.58) base = 58;
  else base = 44;

  // Penalize if UDA single-farmhouse 26,910 sq ft minimum cannot be met inside max land budget
  if (village.jurisdictionType !== "gram-panchayat" && maxAchievableSqft < 26910) {
    base -= 14;
  }
  return Math.max(20, Math.min(98, Math.round(base)));
}

export const SCORING_PRESETS: {
  id: string;
  label: string;
  description: string;
  weights: ScoringWeights;
}[] = [
  {
    id: "balanced",
    label: "Balanced Default",
    description: "Canonical ₹1.50 Cr weights: Water 30%, Legal 22%, Budget 18%, Livability 12%, Airbnb 10%, Soil 8%",
    weights: { ...DEFAULT_WEIGHTS },
  },
  {
    id: "non-monetary",
    label: "Money-No-Object (Non-Monetary)",
    description: "Zero budget constraint (Budget 0%): Pure Water 36%, Legal 27%, Livability 15%, Scenic/Airbnb 12%, Soil 10%",
    weights: { ...NON_MONETARY_WEIGHTS },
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
  weights: ScoringWeights,
  overrideBudgetScore?: number
): number {
  const keys = Object.keys(weights) as ScoringCriterionKey[];
  const totalWeight = keys.reduce((sum, k) => sum + Math.max(0, weights[k]), 0);
  if (totalWeight <= 0) return village.compositeScore;

  const weighted = keys.reduce((sum, k) => {
    const score =
      k === "budgetValue" && overrideBudgetScore !== undefined
        ? overrideBudgetScore
        : village.scores[k] ?? 0;
    return sum + score * (Math.max(0, weights[k]) / totalWeight);
  }, 0);
  return Math.round(weighted * 10) / 10;
}

export interface RankedVillage {
  village: Village;
  liveScore: number;
  liveRank: number;
  rankDelta: number; // positive = moved UP in rank (e.g. from #4 to #2 => +2)
  liveArchetypeRank?: number;
  dynamicBudgetScore?: number;
  estimatedLandCostLakhs?: number;
  achievableSqft?: number | null;
  fitsTargetPlot?: boolean;
}

export function rankVillagesByWeights(
  weights: ScoringWeights,
  config?: BuyerConfig
): RankedVillage[] {
  const budgetCtx = config ? getEffectiveLandBudgetLakhs(config) : null;

  const withScores = VILLAGES.map((village) => {
    const dynBudget = config
      ? computeDynamicBudgetScore(village, config)
      : village.scores.budgetValue;
    const liveScore = computeWeightedScore(village, weights, dynBudget);
    const estimatedLandCostLakhs = config
      ? Number(((config.targetSqft * village.rateSqftMid) / 100_000).toFixed(1))
      : Number(((30000 * village.rateSqftMid) / 100_000).toFixed(1));
    const achievableSqft =
      config && !config.budgetUnlimited && budgetCtx
        ? Math.round((budgetCtx.targetLandLakhs * 100_000) / village.rateSqftMid)
        : config?.budgetUnlimited
        ? null
        : village.achievableSqftAt105L;
    const fitsTargetPlot =
      !config || config.budgetUnlimited
        ? true
        : (achievableSqft ?? 0) >= config.targetSqft * 0.88;

    return {
      village,
      liveScore,
      dynamicBudgetScore: dynBudget,
      estimatedLandCostLakhs,
      achievableSqft,
      fitsTargetPlot,
    };
  });

  withScores.sort((a, b) => {
    if (b.liveScore !== a.liveScore) return b.liveScore - a.liveScore;
    if (b.village.mayJuneStressScore !== a.village.mayJuneStressScore) {
      return b.village.mayJuneStressScore - a.village.mayJuneStressScore;
    }
    return a.village.overallRank - b.village.overallRank;
  });

  let hvRank = 0;
  let ffRank = 0;
  return withScores.map((item, idx) => {
    const liveRank = idx + 1;
    const liveArchetypeRank =
      item.village.archetype === "hill-valley" ? ++hvRank : ++ffRank;
    return {
      village: item.village,
      liveScore: item.liveScore,
      liveRank,
      liveArchetypeRank,
      rankDelta: item.village.overallRank - liveRank,
      dynamicBudgetScore: item.dynamicBudgetScore,
      estimatedLandCostLakhs: item.estimatedLandCostLakhs,
      achievableSqft: item.achievableSqft,
      fitsTargetPlot: item.fitsTargetPlot,
    };
  });
}

export function evaluateVillagesForConfig(config: BuyerConfig): {
  weights: ScoringWeights;
  ranked: RankedVillage[];
  top5: RankedVillage[];
  hillValleyTop3: RankedVillage[];
  fertileFlatTop2: RankedVillage[];
} {
  const weights = getEffectiveWeightsForConfig(config);
  const ranked = rankVillagesByWeights(weights, config);
  const top5 = ranked.slice(0, 5);
  const hillValleyTop3 = ranked
    .filter((r) => r.village.archetype === "hill-valley")
    .slice(0, 3);
  const fertileFlatTop2 = ranked
    .filter((r) => r.village.archetype === "fertile-flat")
    .slice(0, 2);
  return { weights, ranked, top5, hillValleyTop3, fertileFlatTop2 };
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

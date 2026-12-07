// Canonical TypeScript types for data/udaipur-farmhouse-data.json
// Owned by Coordinator — single source of truth shared across Report & Next.js Dashboard.

export type Archetype = "hill-valley" | "fertile-flat";
export type JurisdictionType = "gram-panchayat" | "uda-expansion" | "uda-fringe";

export type ScoringCriterionKey =
  | "waterSecurity"
  | "legalClarity"
  | "budgetValue"
  | "resaleLiquidity"
  | "schoolAccess"
  | "livabilityConnectivity"
  | "airbnbScenicAppeal"
  | "soilFarmingSuitability";

export type ScoringWeights = Record<ScoringCriterionKey, number>;

export interface ResaleProfile {
  resaleScore: number;
  resaleRank: number;
  liquidityTier: string;
  estimatedExitMonths: string;
  primaryBuyerPool: string;
  exitFrictionNote: string;
  subScores: {
    buyerPoolDepth: number;
    highwayVisibility: number;
    titleTransferability: number;
    ticketFlexibility: number;
  };
}

export interface NearestSchoolEntry {
  name: string;
  board: string;
  location: string;
  roadKm: number;
  driveMin: number;
}

export interface SchoolProfile {
  schoolScore: number;
  schoolRank: number;
  availabilityTier: string;
  nearestSchoolName: string;
  nearestSchoolBoard: string;
  nearestSchoolLocation: string;
  nearestSchoolRoadKm: number;
  nearestSchoolDriveMin: number;
  schoolsWithin25MinCount: number;
  schoolsWithin35MinCount: number;
  schoolsWithin40MinCount: number;
  schoolBusCoverage: string;
  commuteNote: string;
  localRuralOptions: string;
  subScores: {
    nearestProximity: number;
    availabilityDepth: number;
    busCorridorFeasibility: number;
  };
  nearestSchoolsList: NearestSchoolEntry[];
}

export interface UdaipurSchoolDirectoryItem {
  id: string;
  name: string;
  board: string;
  location: string;
  sector: string;
  lat: number;
  lng: number;
}

export interface RateBand {
  low: number;
  mid: number;
  high: number;
}

export interface NormalizedRates {
  sqft: RateBand;
  kachchaBigha: RateBand;
  puccaBigha: RateBand;
  acre: RateBand;
  hectare: RateBand;
}

export interface Village {
  id: string;
  name: string;
  corridor: string;
  corridorId: string;
  archetype: Archetype;
  tehsil: string;
  district: string;
  lat: number;
  lng: number;
  straightLineKm: number;
  roadKm: number;
  outerRimFlag: boolean;
  cgwbBlock: string;
  cgwbStatus2025: string;
  cgwbStageNote: string;
  mayJuneStressScore: number;
  twelveMonthWaterScore: number;
  borewellDepthFt: string | Record<string, unknown>;
  preMonsoonRisk: string;
  surfaceWaterRecharge: string;
  waterQualityRisk: string;
  terrainAndView: string;
  soilAndOrganicSuitability: string;
  hydrogeologicalJustification: string;
  nearestSajjangarhEszEdgeKm: number | null;
  nearestExclusionKm: number;
  nearestExclusionName: string;
  dabokArpDistanceKm: number | null;
  dabokArpBearingDeg: number | null;
  aaiAirportNoiseFlag: string;
  microSitingCondition: string | null;
  authorityStatus: string;
  jurisdictionType: JurisdictionType;
  legalRiskLevel: string;
  masterPlanZoneNote: string;
  environmentalAaiFlags: string;
  section42Risk: string;
  conversionRoute: string;
  legalVerdict: string;
  keyRedFlags: string[];
  rateSqftLow: number;
  rateSqftMid: number;
  rateSqftHigh: number;
  dlcAgriSqft: string | number;
  dlcConvertedSqft: string | number;
  dlcPctOfMarket: string | number;
  ratesNormalized: NormalizedRates;
  achievableSqftAt105L: number;
  achievableSqftRange100To115L: [number, number];
  sweetSpotFit: boolean;
  liquidity: string;
  appreciation5yrCagr: string;
  marketNotes: string;
  cityCenterMin: string;
  airportMin: string;
  nearestHospitals: string;
  nearestSchools: string;
  roadQuality: string;
  internetConnectivity: string;
  livabilityScore10: number;
  airbnbTier: Archetype;
  airbnbBaseAnnualNetInr: number;
  airbnbBaseMonthlyNetInr: number;
  scores: ScoringWeights;
  resaleProfile: ResaleProfile;
  schoolProfile: SchoolProfile;
  compositeScore: number;
  overallRank: number;
  archetypeRank: number;
  isTop5: boolean;
  summaryTakeaway: string;
}

export interface ExclusionZone {
  id: string;
  name: string;
  severity: string;
  category: string;
  center: { lat: number; lng: number };
  buffer_radius_km: number;
  polygon_geojson: {
    type: "Polygon";
    coordinates: number[][][];
  };
  affected_villages_vetoed: string[];
  contamination_evidence: string;
  citations: string[];
}

export interface VetoedPocket {
  id: string;
  name: string;
  lat: number;
  lng: number;
  straightLineKm: number;
  roadKm: number;
  action: "HARD VETO" | "EXCLUDED" | "DROPPED";
  category: string;
  reason: string;
}

export interface LayoutZone {
  id: string;
  label: string;
  phase: string;
  rural_2026_status: string;
  area_sqft: number;
  pct_of_plot: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  wind_zone: string;
  notes: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
  critical: boolean;
}

export interface ChecklistCategory {
  categoryId: string;
  categoryTitle: string;
  phase: string;
  items: ChecklistItem[];
}

export interface SourceItem {
  category: string;
  title: string;
  url: string;
}

export interface OfficialPortal {
  name: string;
  url: string;
  note: string;
}

export type CandidatePlotCategory =
  | "raw-land"
  | "converted-plot"
  | "turnkey-villa"
  | "bulk-land";

export interface CandidatePlot {
  id: string;
  villageId: string;
  title: string;
  category: CandidatePlotCategory;
  categoryLabel: string;
  askingPriceLakhs: number | null;
  askingPriceDisplay: string;
  areaSqft: number;
  areaDisplay: string;
  impliedRateSqft: number;
  roadAccess: string;
  ownership: string;
  portal: string;
  listedDate: string;
  listingUrl: string;
  fitBadge: string;
  highlights: string[];
  auditChecks: string[];
}

export interface UdaipurFarmhouseDataset {
  metadata: {
    projectTitle: string;
    version: string;
    generatedDate: string;
    currency: string;
    cityCenter: { name: string; lat: number; lng: number };
    dabokAirportArp: { name: string; lat: number; lng: number; runwayOrientation: string };
    radiusTargetKm: { min: number; max: number; basis: string };
    buyerProfile: {
      residency: string;
      category: string;
      totalBudgetInr: number;
      totalBudgetLakhs: number;
      landBudgetLakhs: { min: number; target: number; max: number };
      setupBudgetLakhs: { min: number; target: number; max: number };
      plotSizeSqft: {
        acceptableMin: number;
        sweetSpotMin: number;
        target: number;
        sweetSpotMax: number;
        acceptableMax: number;
      };
      fundingSource: string;
      cowshedPhasing: string;
      airbnbModel: string;
    };
    rosterSummary: {
      totalVillages: number;
      hillValleyCount: number;
      fertileFlatCount: number;
      hillValleyPct: number;
      fertileFlatPct: number;
      vetoedOrExcludedCount: number;
    };
    honestyDisclaimer: string;
  };
  udaipurSchoolsDirectory: UdaipurSchoolDirectoryItem[];
  candidatePlots: CandidatePlot[];
  scoringConfig: {
    defaultWeights: ScoringWeights;
    criteria: {
      key: ScoringCriterionKey;
      label: string;
      defaultWeight: number;
      description: string;
    }[];
  };
  topPicks: {
    overallTop5: string[];
    hillValleyTop3: string[];
    fertileFlatTop2: string[];
    resaleTop5?: string[];
    schoolTop5?: string[];
  };
  villages: Village[];
  exclusionZones: ExclusionZone[];
  vetoedPockets: VetoedPocket[];
  mewarAreaUnits: {
    critical_warning: string;
    conversion_factors: Record<string, unknown>;
    tehsil_conventions: {
      tehsil: string;
      district: string;
      official_record: string;
      local_broker_practice: string;
    }[];
  };
  statutoryFramework: {
    udaFrameworkTimeline: Record<string, unknown>;
    conversionRules2026: Record<string, unknown>;
    farmhouseBylaws2025: Record<string, unknown>;
    specificUseLegality: Record<string, unknown>;
    section42AndTitleAudit: Record<string, unknown>;
    environmentalAndAaiZones: Record<string, unknown>;
    homestayScheme2026: Record<string, unknown>;
    ltcgSection54And82Caution: Record<string, unknown>;
    hardAutoRejectList: Record<string, unknown>[];
    stampDutyRajasthan2026: Record<string, unknown>;
    officialPortals: OfficialPortal[];
  };
  hydrogeologyAndWaterBudget: {
    districtSummary: Record<string, unknown>;
    blockAudit: Record<string, unknown>[];
    summerWaterBudget: Record<string, unknown>;
    scoringMethodology: Record<string, unknown>;
  };
  setupCostingAndCapex: {
    dynamicUnitRates: Record<string, unknown>;
    phase0Scenarios: Record<string, unknown>;
    cowshedEngineering: Record<string, unknown>;
    phase1And2Roadmap: Record<string, unknown>;
  };
  airbnbAndOpexModel: {
    marketBenchmarks2026: Record<string, unknown>;
    revenueModel: Record<string, unknown>;
    wholeFarmOpexTiers: Record<
      string,
      {
        label: string;
        cows: number;
        totalMonthlyInr: number;
        totalAnnualInr: number;
        cowshedSubOpexInr: number;
        breakdown: Record<string, number>;
      }
    >;
    airbnbOffsetSummary: Record<string, unknown>;
    scopeClarification: string;
  };
  masterSiteLayout30k: {
    windRoseUdaipur: Record<string, unknown>;
    layout: {
      plot_dimensions_ft: Record<string, unknown>;
      coordinate_system: Record<string, unknown>;
      rajasthan_farmhouse_compliance: Record<string, unknown>;
      gates: Record<string, unknown>[];
      wind_vectors: Record<string, unknown>[];
      zones: LayoutZone[];
    };
  };
  dueDiligenceChecklist: ChecklistCategory[];
  sources: SourceItem[];
}

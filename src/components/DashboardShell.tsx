"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Compass,
  Map as MapIcon,
  Sliders,
  Calculator,
  Droplets,
  ShieldAlert,
  ClipboardCheck,
  Mountain,
  AlertTriangle,
  FileText,
  LandPlot,
} from "lucide-react";
import {
  dataset,
  BuyerConfig,
  DEFAULT_BUYER_CONFIG,
  formatNumber,
} from "@/lib/dataset";
import BuyerConfigBar from "@/components/BuyerConfigBar";
import OverviewTab from "@/components/tabs/OverviewTab";
import CorridorMapTab from "@/components/tabs/CorridorMapTab";
import ScoringMatrixTab from "@/components/tabs/ScoringMatrixTab";
import FinancialsTab from "@/components/tabs/FinancialsTab";
import LayoutWaterTab from "@/components/tabs/LayoutWaterTab";
import RiskExplorerTab from "@/components/tabs/RiskExplorerTab";
import ChecklistReportTab from "@/components/tabs/ChecklistReportTab";
import CandidatePlotsTab from "@/components/tabs/CandidatePlotsTab";

export type TabId =
  | "overview"
  | "map"
  | "scoring"
  | "candidate-plots"
  | "financials"
  | "layout-water"
  | "explorer"
  | "checklist-report";

interface TabDef {
  id: TabId;
  shortLabel: string;
  fullLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabDef[] = [
  {
    id: "overview",
    shortLabel: "Overview & Top-5",
    fullLabel: "1. Executive Overview & Top-5 Picks",
    icon: Compass,
  },
  {
    id: "map",
    shortLabel: "Corridor Map",
    fullLabel: "2. Interactive Corridor Map",
    icon: MapIcon,
  },
  {
    id: "scoring",
    shortLabel: "Scoring Matrix",
    fullLabel: "3. Weighted Decision Matrix, Resale & Schools",
    icon: Sliders,
  },
  {
    id: "candidate-plots",
    shortLabel: "Candidate Plots",
    fullLabel: "4. Verified Live Candidate Plots (12 Leads)",
    icon: LandPlot,
  },
  {
    id: "financials",
    shortLabel: "Units, CAPEX & Airbnb",
    fullLabel: "5. Mewar Units, ₹1.50 Cr CAPEX & Airbnb",
    icon: Calculator,
  },
  {
    id: "layout-water",
    shortLabel: "30k Layout & Water",
    fullLabel: "6. 30,000 sq ft Layout & Summer Water",
    icon: Droplets,
  },
  {
    id: "explorer",
    shortLabel: "Water & Legal",
    fullLabel: "7. Water, Master Plan & Legal Explorer",
    icon: ShieldAlert,
  },
  {
    id: "checklist-report",
    shortLabel: "Checklist & Report",
    fullLabel: "8. Due-Diligence Checklist & Report",
    icon: ClipboardCheck,
  },
];

const VALID_TABS = new Set<string>(TABS.map((t) => t.id));

interface DashboardShellProps {
  reportMarkdown: string | null;
  reportLastModified: string | null;
}

export default function DashboardShell({
  reportMarkdown,
  reportLastModified,
}: DashboardShellProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [buyerConfig, setBuyerConfig] = useState<BuyerConfig>({
    ...DEFAULT_BUYER_CONFIG,
  });
  const [selectedMapVillageId, setSelectedMapVillageId] = useState<
    string | null
  >(null);
  const [selectedCapexVillageId, setSelectedCapexVillageId] = useState<
    string | null
  >(null);

  // Read initial tab from URL query string cleanly on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlTab = params.get("tab");
    const urlVillage = params.get("village");
    if (urlTab && VALID_TABS.has(urlTab)) {
      setActiveTab(urlTab as TabId);
    }
    if (urlVillage) {
      setSelectedMapVillageId(urlVillage);
    }
  }, []);

  const switchTab = useCallback((nextTab: TabId, villageId?: string) => {
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      if (villageId) {
        url.searchParams.set("village", villageId);
      } else {
        url.searchParams.delete("village");
      }
      window.history.replaceState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleViewOnMap = useCallback(
    (villageId: string) => {
      setSelectedMapVillageId(villageId);
      switchTab("map", villageId);
    },
    [switchTab]
  );

  const handleLoadInCapex = useCallback(
    (villageId: string) => {
      setSelectedCapexVillageId(villageId);
      switchTab("financials", villageId);
    },
    [switchTab]
  );

  return (
    <div className="min-h-screen flex flex-col bg-sandstone-50 text-charcoal">
      {/* Top Architectural Brand Header + Sticky Tab Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sandstone-200 shadow-sm no-print">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Brand Row */}
          <div className="flex items-center justify-between py-3 border-b border-sandstone-100 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-aravalli-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Mountain className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif text-base sm:text-lg font-semibold tracking-tight text-charcoal truncate">
                    Udaipur Farmhouse Intelligence
                  </h1>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-aravalli-50 text-aravalli-700 border border-aravalli-200">
                    v{dataset.metadata.version} • {dataset.metadata.generatedDate}
                  </span>
                </div>
                <p className="text-xs text-charcoal-500 truncate">
                  Mewar Land Selection •{" "}
                  {buyerConfig.budgetUnlimited
                    ? "Non-Monetary Mode (No Budget Cap)"
                    : `₹${(buyerConfig.totalBudgetLakhs / 100).toFixed(2)} Cr All-In`}{" "}
                  • {formatNumber(buyerConfig.targetSqft)} sq ft •{" "}
                  {buyerConfig.airbnbEnabled ? "Airbnb Wing" : "Private Only"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs">
              <div className="hidden xl:flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sandstone-100 text-charcoal-700 font-medium tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-aravalli-600" />
                  {dataset.metadata.rosterSummary.hillValleyCount} Hill-Valley
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sandstone-100 text-charcoal-700 font-medium tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-terracotta-500" />
                  {dataset.metadata.rosterSummary.fertileFlatCount} Fertile-Flat
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-veto-50 text-veto-700 font-medium tabular-nums border border-veto-100">
                  <span className="w-2 h-2 rounded-full bg-veto-600" />
                  {dataset.metadata.rosterSummary.vetoedOrExcludedCount} Vetoed/Excl.
                </span>
              </div>
              <Link
                href="/report"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-aravalli-50 hover:bg-aravalli-100 text-aravalli-800 border border-aravalli-200 font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-aravalli-600" />
                <span className="hidden sm:inline">Full Report</span>
                <span className="sm:hidden">Report</span>
              </Link>
            </div>
          </div>

          {/* 7-Tab Navigation Strip */}
          <nav
            aria-label="Dashboard sections"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2 -mx-1 px-1"
          >
            {TABS.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  title={tab.fullLabel}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all shrink-0 ${
                    isActive
                      ? "bg-aravalli-600 text-white shadow-sm"
                      : "text-charcoal-600 hover:text-charcoal hover:bg-sandstone-100"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-white" : "text-charcoal-500"
                    }`}
                  />
                  <span className="tabular-nums opacity-70 text-[11px] hidden sm:inline">
                    {index + 1}.
                  </span>
                  <span>{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Global Buyer Configuration Bar (Optional Budget, Plot Sq Ft, Airbnb, Cowshed) */}
      <BuyerConfigBar config={buyerConfig} onChange={setBuyerConfig} />

      {/* Main Active Tab View */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === "overview" && (
          <OverviewTab
            buyerConfig={buyerConfig}
            onUpdateConfig={setBuyerConfig}
            onViewOnMap={handleViewOnMap}
            onLoadInCapex={handleLoadInCapex}
            onNavigateTab={switchTab}
          />
        )}
        {activeTab === "map" && (
          <CorridorMapTab
            buyerConfig={buyerConfig}
            initialSelectedVillageId={selectedMapVillageId}
            onSelectVillage={setSelectedMapVillageId}
            onLoadInCapex={handleLoadInCapex}
          />
        )}
        {activeTab === "scoring" && (
          <ScoringMatrixTab
            buyerConfig={buyerConfig}
            onViewOnMap={handleViewOnMap}
          />
        )}
        {activeTab === "candidate-plots" && (
          <CandidatePlotsTab
            buyerConfig={buyerConfig}
            onViewOnMap={handleViewOnMap}
            onLoadInCapex={handleLoadInCapex}
          />
        )}
        {activeTab === "financials" && (
          <FinancialsTab
            buyerConfig={buyerConfig}
            initialVillageId={selectedCapexVillageId}
          />
        )}
        {activeTab === "layout-water" && (
          <LayoutWaterTab buyerConfig={buyerConfig} />
        )}
        {activeTab === "explorer" && (
          <RiskExplorerTab onViewOnMap={handleViewOnMap} />
        )}
        {activeTab === "checklist-report" && (
          <ChecklistReportTab
            reportMarkdown={reportMarkdown}
            reportLastModified={reportLastModified}
          />
        )}
      </main>

      {/* Grounded Honesty Disclaimer Footer */}
      <footer className="border-t border-sandstone-200 bg-white/80 mt-auto no-print">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-start gap-2.5 text-xs text-charcoal-600 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-charcoal">
                Data Provenance & Verification Disclaimer:{" "}
              </span>
              {dataset.metadata.honestyDisclaimer}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-sandstone-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-charcoal-500">
            <span>
              Single Canonical Source:{" "}
              <code className="font-mono text-charcoal-700 bg-sandstone-100 px-1.5 py-0.5 rounded">
                data/udaipur-farmhouse-data.json
              </code>{" "}
              (v{dataset.metadata.version})
            </span>
            <span>
              City Center Reference: {dataset.metadata.cityCenter.name} (
              {dataset.metadata.cityCenter.lat}, {dataset.metadata.cityCenter.lng})
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

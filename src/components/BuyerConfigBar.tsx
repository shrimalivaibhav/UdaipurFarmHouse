"use client";

import React, { useState } from "react";
import {
  SlidersHorizontal,
  IndianRupee,
  Infinity as InfinityIcon,
  Maximize2,
  Home,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import {
  BuyerConfig,
  DEFAULT_BUYER_CONFIG,
  isDefaultBuyerConfig,
  formatNumber,
} from "@/lib/dataset";

interface BuyerConfigBarProps {
  config: BuyerConfig;
  onChange: (next: BuyerConfig) => void;
}

const BUDGET_PRESETS = [
  { label: "₹1.5 Cr", lakhs: 150 },
  { label: "₹2.5 Cr", lakhs: 250 },
  { label: "₹4.0 Cr", lakhs: 400 },
];

const SQFT_PRESETS = [20000, 25000, 30000, 40000, 50000];
const COW_PRESETS: (0 | 5 | 8 | 10)[] = [0, 5, 8, 10];

export default function BuyerConfigBar({
  config,
  onChange,
}: BuyerConfigBarProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const isDefault = isDefaultBuyerConfig(config);

  const summaryText = [
    config.budgetUnlimited
      ? "No Budget Limit (Non-Monetary)"
      : `₹${(config.totalBudgetLakhs / 100).toFixed(2)} Cr Cap`,
    `${formatNumber(config.targetSqft)} sq ft`,
    config.airbnbEnabled ? "Airbnb: On" : "Private Only",
    config.cowsCount === 0 ? "0 Cows (Yrs 3–5)" : `${config.cowsCount} Cows`,
  ].join(" • ");

  return (
    <div className="bg-sandstone-100/90 border-b border-sandstone-200 no-print">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        {/* Mobile Collapsible Header */}
        <div className="flex lg:hidden items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="flex items-center gap-2 text-xs font-semibold text-charcoal min-w-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-aravalli-600 shrink-0" />
            <span className="truncate">{summaryText}</span>
            {mobileExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-charcoal-500 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-charcoal-500 shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({ ...config, budgetUnlimited: !config.budgetUnlimited })
            }
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border shrink-0 transition-colors ${
              config.budgetUnlimited
                ? "bg-aravalli-600 text-white border-aravalli-600"
                : "bg-white text-charcoal-700 border-sandstone-300"
            }`}
          >
            {config.budgetUnlimited ? "Non-Monetary On" : "Ignore Budget"}
          </button>
        </div>

        {/* Full Responsive Controls */}
        <div
          className={`${
            mobileExpanded ? "flex mt-2.5 pt-2.5 border-t border-sandstone-200" : "hidden"
          } lg:flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 text-xs`}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {/* Label */}
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-charcoal-500">
              <SlidersHorizontal className="w-3.5 h-3.5 text-aravalli-600" />
              Parameters
            </div>

            {/* 1. Budget Mode + Optional Amount */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="inline-flex rounded-lg bg-white border border-sandstone-300 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...config, budgetUnlimited: false })
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    !config.budgetUnlimited
                      ? "bg-charcoal text-white"
                      : "text-charcoal-600 hover:text-charcoal"
                  }`}
                >
                  <IndianRupee className="w-3 h-3" />
                  Budget Cap
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, budgetUnlimited: true })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    config.budgetUnlimited
                      ? "bg-aravalli-600 text-white"
                      : "text-charcoal-600 hover:text-charcoal"
                  }`}
                >
                  <InfinityIcon className="w-3 h-3" />
                  No Limit (Non-Monetary)
                </button>
              </div>

              {!config.budgetUnlimited && (
                <div className="flex items-center gap-1">
                  <div className="relative flex items-center">
                    <span className="absolute left-2 text-[11px] font-semibold text-charcoal-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      aria-label="Total Budget in Crores"
                      min={0.75}
                      max={15}
                      step={0.1}
                      value={Number((config.totalBudgetLakhs / 100).toFixed(2))}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val) && val > 0) {
                          onChange({
                            ...config,
                            totalBudgetLakhs: Math.round(
                              Math.min(1500, Math.max(75, val * 100))
                            ),
                          });
                        }
                      }}
                      className="w-[74px] pl-5 pr-6 py-1 rounded-lg border border-sandstone-300 bg-white text-xs font-semibold text-charcoal tabular-nums focus:outline-none focus:ring-2 focus:ring-aravalli-500"
                    />
                    <span className="absolute right-2 text-[10px] font-medium text-charcoal-500">
                      Cr
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1">
                    {BUDGET_PRESETS.map((p) => (
                      <button
                        key={p.lakhs}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            budgetUnlimited: false,
                            totalBudgetLakhs: p.lakhs,
                          })
                        }
                        className={`px-2 py-1 rounded-md text-[11px] font-medium border tabular-nums transition-colors ${
                          config.totalBudgetLakhs === p.lakhs
                            ? "bg-aravalli-50 text-aravalli-800 border-aravalli-300"
                            : "bg-white text-charcoal-600 border-sandstone-200 hover:bg-sandstone-50"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Target Plot Size */}
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-charcoal-500" />
              <label htmlFor="global-sqft-select" className="text-[11px] font-medium text-charcoal-600">
                Plot:
              </label>
              <select
                id="global-sqft-select"
                value={config.targetSqft}
                onChange={(e) =>
                  onChange({ ...config, targetSqft: Number(e.target.value) })
                }
                className="rounded-lg border border-sandstone-300 bg-white px-2 py-1 text-[11px] font-semibold text-charcoal tabular-nums focus:outline-none focus:ring-2 focus:ring-aravalli-500"
              >
                {SQFT_PRESETS.map((sf) => (
                  <option key={sf} value={sf}>
                    {formatNumber(sf)} sq ft
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Airbnb Use Toggle */}
            <div className="flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-charcoal-500" />
              <div className="inline-flex rounded-lg bg-white border border-sandstone-300 p-0.5">
                <button
                  type="button"
                  onClick={() => onChange({ ...config, airbnbEnabled: true })}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                    config.airbnbEnabled
                      ? "bg-aravalli-600 text-white"
                      : "text-charcoal-600 hover:text-charcoal"
                  }`}
                >
                  Airbnb On
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...config, airbnbEnabled: false })}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                    !config.airbnbEnabled
                      ? "bg-charcoal text-white"
                      : "text-charcoal-600 hover:text-charcoal"
                  }`}
                >
                  Private Only
                </button>
              </div>
            </div>

            {/* 4. Cowshed Herd Size */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="global-cows-select" className="text-[11px] font-medium text-charcoal-600">
                Cows:
              </label>
              <select
                id="global-cows-select"
                value={config.cowsCount}
                onChange={(e) =>
                  onChange({
                    ...config,
                    cowsCount: Number(e.target.value) as 0 | 5 | 8 | 10,
                  })
                }
                className="rounded-lg border border-sandstone-300 bg-white px-2 py-1 text-[11px] font-semibold text-charcoal tabular-nums focus:outline-none focus:ring-2 focus:ring-aravalli-500"
              >
                {COW_PRESETS.map((c) => (
                  <option key={c} value={c}>
                    {c === 0 ? "0 (Deferred Yrs 3–5)" : `${c} Cows`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right Status + Reset */}
          <div className="flex items-center gap-2">
            {config.budgetUnlimited && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-aravalli-100 text-aravalli-800 border border-aravalli-300 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                Pure Non-Monetary Mode (Budget 0%)
              </span>
            )}
            {!isDefault && (
              <button
                type="button"
                onClick={() => onChange({ ...DEFAULT_BUYER_CONFIG })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-sandstone-50 border border-sandstone-300 text-[11px] font-semibold text-charcoal-700 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Default
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

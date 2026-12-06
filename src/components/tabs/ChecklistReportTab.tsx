"use client";

import React, { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ClipboardCheck,
  FileText,
  Printer,
  RotateCcw,
  Download,
  AlertTriangle,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { dataset } from "@/lib/dataset";

const STORAGE_KEY = "udaipur_farmhouse_due_diligence_v1";

interface ChecklistReportTabProps {
  reportMarkdown: string | null;
  reportLastModified: string | null;
}

export default function ChecklistReportTab({
  reportMarkdown,
  reportLastModified,
}: ChecklistReportTabProps) {
  const [subView, setSubView] = useState<"checklist" | "report">("checklist");
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [criticalOnly, setCriticalOnly] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Hydrate persisted checklist state from localStorage safely
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCheckedIds(parsed);
        }
      }
    } catch {
      // ignore localStorage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore localStorage write errors
    }
  }, [checkedIds, hydrated]);

  const stats = useMemo(() => {
    const allItems = dataset.dueDiligenceChecklist.flatMap((c) => c.items);
    const total = allItems.length;
    const completed = allItems.filter((item) => checkedIds[item.id]).length;
    const criticalTotal = allItems.filter((item) => item.critical).length;
    const criticalDone = allItems.filter(
      (item) => item.critical && checkedIds[item.id]
    ).length;
    return {
      total,
      completed,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      criticalTotal,
      criticalDone,
    };
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetChecklist = () => {
    setCheckedIds({});
  };

  const handleDownloadReport = () => {
    if (!reportMarkdown) return;
    const blob = new Blob([reportMarkdown], {
      type: "text/markdown;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "UDAIPUR_FARMHOUSE_REPORT.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Toggle (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="inline-flex rounded-xl bg-white border border-sandstone-200 p-1 shadow-sm self-start">
          <button
            type="button"
            onClick={() => setSubView("checklist")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              subView === "checklist"
                ? "bg-aravalli-600 text-white shadow-sm"
                : "text-charcoal-600 hover:text-charcoal"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Field-Visit Due-Diligence Checklist ({stats.completed}/{stats.total})
          </button>
          <button
            type="button"
            onClick={() => setSubView("report")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              subView === "report"
                ? "bg-aravalli-600 text-white shadow-sm"
                : "text-charcoal-600 hover:text-charcoal"
            }`}
          >
            <FileText className="w-4 h-4" />
            Comprehensive Research Report
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subView === "checklist" ? (
            <>
              <button
                type="button"
                onClick={() => setCriticalOnly((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  criticalOnly
                    ? "bg-veto-50 text-veto-700 border-veto-200"
                    : "bg-white text-charcoal-700 border-sandstone-300 hover:bg-sandstone-50"
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                {criticalOnly ? "Showing Critical Only" : "Filter Critical Only"}
              </button>
              <button
                type="button"
                onClick={resetChecklist}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white border border-sandstone-300 text-charcoal-600 hover:bg-sandstone-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-charcoal text-white hover:bg-charcoal-700 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Checklist
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <a
                href="/report"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-sandstone-300 text-charcoal-700 hover:bg-sandstone-100 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-aravalli-600" />
                Open Shareable /report Page
              </a>
              <button
                type="button"
                disabled={!reportMarkdown}
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-aravalli-600 hover:bg-aravalli-700 disabled:opacity-50 text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report (.md)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* VIEW 1: PRINTABLE INTERACTIVE DUE-DILIGENCE CHECKLIST */}
      {subView === "checklist" && (
        <div className="space-y-6 print-container">
          {/* Progress Header */}
          <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
                  Field-Visit &amp; Pre-Token Due-Diligence Checklist
                </h2>
                <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
                  All {stats.total} verification gates across 5 stages. Checkmarks save automatically in your browser&apos;s <code className="font-mono text-xs">localStorage</code> for on-site Udaipur visits.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0 tabular-nums">
                <div className="text-right">
                  <div className="text-xl font-bold text-aravalli-700">
                    {stats.completed} / {stats.total} Verified ({stats.pct}%)
                  </div>
                  <div className="text-xs text-charcoal-500">
                    Critical Gates: {stats.criticalDone} / {stats.criticalTotal}
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full h-3 bg-sandstone-100 rounded-full overflow-hidden border border-sandstone-200">
              <div
                className="h-full bg-aravalli-600 transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </section>

          {/* 5 Category Cards */}
          <div className="space-y-5">
            {dataset.dueDiligenceChecklist.map((cat) => {
              const items = criticalOnly
                ? cat.items.filter((i) => i.critical)
                : cat.items;
              if (items.length === 0) return null;
              const catDone = items.filter((i) => checkedIds[i.id]).length;

              return (
                <section
                  key={cat.categoryId}
                  className="rounded-2xl bg-white border border-sandstone-200 shadow-card overflow-hidden print-break-inside-avoid"
                >
                  <div className="px-5 py-3.5 bg-sandstone-50 border-b border-sandstone-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-base font-semibold text-charcoal">
                        {cat.categoryTitle}
                      </h3>
                      <p className="text-[11px] text-charcoal-500">{cat.phase}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-sandstone-300 text-xs font-semibold text-charcoal tabular-nums">
                      {catDone} / {items.length}
                    </span>
                  </div>

                  <div className="divide-y divide-sandstone-100">
                    {items.map((item) => {
                      const checked = Boolean(checkedIds[item.id]);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start gap-3.5 p-4 sm:px-5 cursor-pointer transition-colors ${
                            checked
                              ? "bg-aravalli-50/35"
                              : "hover:bg-sandstone-50/60"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleItem(item.id)}
                            className="mt-1 h-4 w-4 rounded border-sandstone-400 text-aravalli-600 focus:ring-aravalli-500 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-semibold ${
                                  checked
                                    ? "line-through text-charcoal-500"
                                    : "text-charcoal"
                                }`}
                              >
                                {item.title}
                              </span>
                              {item.critical && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-veto-50 text-veto-700 border border-veto-200">
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  Critical Gate
                                </span>
                              )}
                              {checked && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-aravalli-600" />
                              )}
                            </div>
                            <p className="text-xs text-charcoal-600 leading-relaxed">
                              {item.detail}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: IN-APP COMPREHENSIVE REPORT VIEWER */}
      {subView === "report" && (
        <section className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-8 shadow-card">
          {reportMarkdown ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sandstone-200 text-xs text-charcoal-500">
                <span>
                  Source:{" "}
                  <code className="font-mono text-charcoal bg-sandstone-100 px-1.5 py-0.5 rounded">
                    docs/UDAIPUR_FARMHOUSE_REPORT.md
                  </code>
                </span>
                {reportLastModified && (
                  <span>
                    Last updated:{" "}
                    {new Date(reportLastModified).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}
              </div>

              <article className="prose prose-stone prose-sm sm:prose-base max-w-none prose-headings:font-serif prose-headings:text-charcoal prose-a:text-aravalli-700 prose-strong:text-charcoal prose-table:text-xs prose-th:bg-sandstone-50 prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2 prose-blockquote:border-aravalli-600 prose-blockquote:bg-aravalli-50/40 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg overflow-x-auto">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {reportMarkdown}
                </ReactMarkdown>
              </article>
            </div>
          ) : (
            <div className="py-12 text-center space-y-3 max-w-lg mx-auto">
              <FileText className="w-10 h-10 text-charcoal-400 mx-auto" />
              <h3 className="font-serif text-lg font-semibold text-charcoal">
                Comprehensive Report File Pending Generation
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed">
                This viewer automatically renders{" "}
                <code className="font-mono bg-sandstone-100 px-1.5 py-0.5 rounded">
                  docs/UDAIPUR_FARMHOUSE_REPORT.md
                </code>{" "}
                server-side as soon as the report writer finishes publishing it. Refresh the page once the file is saved.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  Link2,
  List,
  Mountain,
  Printer,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { ReportHeading } from "@/lib/reportLoader";

interface StandaloneReportViewProps {
  markdown: string | null;
  lastModified: string | null;
  headings: ReportHeading[];
}

function slugifyClient(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export default function StandaloneReportView({
  markdown,
  lastModified,
  headings,
}: StandaloneReportViewProps) {
  const [copied, setCopied] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement("input");
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Build deterministic heading ID lookup in document order
  const headingIdsByOrder = useMemo(() => headings.map((h) => h.id), [headings]);

  let renderHeadingCursor = 0;
  const nextHeadingId = (children: React.ReactNode): string => {
    const idx = renderHeadingCursor++;
    if (idx < headingIdsByOrder.length) {
      return headingIdsByOrder[idx];
    }
    return slugifyClient(extractText(children)) || `section-${idx}`;
  };

  const formattedDate = lastModified
    ? new Date(lastModified).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Dec 2026";

  return (
    <div className="min-h-screen bg-sandstone-50 text-charcoal flex flex-col">
      {/* Sticky Shareable Report Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sandstone-200 shadow-sm no-print">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-charcoal-700 bg-sandstone-100 hover:bg-sandstone-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Dashboard
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-aravalli-600 text-white flex items-center justify-center shrink-0">
                <Mountain className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-sm sm:text-base font-semibold text-charcoal truncate">
                  Udaipur Farmhouse — Full Research Report
                </div>
                <div className="text-[11px] text-charcoal-500 hidden sm:block truncate">
                  18 Verified Villages • Top-5 Picks • 2026 Legal &amp; Hydrogeology • ₹1.50 Cr Model
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                copied
                  ? "bg-aravalli-50 text-aravalli-700 border-aravalli-300"
                  : "bg-white text-charcoal-700 border-sandstone-300 hover:bg-sandstone-100"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-aravalli-600" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  Copy Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-charcoal-700 border border-sandstone-300 hover:bg-sandstone-100 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
            <a
              href="/api/report?download=1"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-aravalli-600 hover:bg-aravalli-700 text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download .md
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Layout with Sticky TOC Sidebar */}
      <div className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {markdown ? (
          <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
            {/* Mobile Collapsible TOC */}
            <div className="lg:hidden no-print">
              <button
                type="button"
                onClick={() => setMobileTocOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-sandstone-200 shadow-sm text-xs font-semibold text-charcoal"
              >
                <span className="inline-flex items-center gap-2">
                  <List className="w-4 h-4 text-aravalli-600" />
                  Table of Contents ({headings.length} sections)
                </span>
                {mobileTocOpen ? (
                  <ChevronUp className="w-4 h-4 text-charcoal-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-charcoal-500" />
                )}
              </button>
              {mobileTocOpen && (
                <nav
                  aria-label="Report sections"
                  className="mt-2 p-3 rounded-xl bg-white border border-sandstone-200 shadow-sm max-h-80 overflow-y-auto space-y-1"
                >
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      onClick={() => setMobileTocOpen(false)}
                      className={`block py-1 rounded text-xs transition-colors hover:text-aravalli-700 ${
                        h.level === 2
                          ? "font-semibold text-charcoal px-2"
                          : "text-charcoal-600 pl-5 pr-2"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            {/* Desktop Sticky TOC Sidebar */}
            <aside className="hidden lg:block sticky top-20 max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-2xl bg-white border border-sandstone-200 p-4 shadow-card no-print">
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-sandstone-200">
                <List className="w-4 h-4 text-aravalli-600" />
                <h2 className="font-serif text-sm font-semibold text-charcoal">
                  Contents
                </h2>
              </div>
              <nav aria-label="Table of contents" className="space-y-1">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`block py-1 rounded-md transition-colors hover:bg-sandstone-100 hover:text-aravalli-700 leading-snug ${
                      h.level === 2
                        ? "text-xs font-semibold text-charcoal px-2 mt-1.5"
                        : "text-[11px] text-charcoal-600 pl-4 pr-2"
                    }`}
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Full Report Article */}
            <main className="rounded-2xl bg-white border border-sandstone-200 p-5 sm:p-8 lg:p-10 shadow-card min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-sandstone-200 text-xs text-charcoal-500">
                <span className="inline-flex items-center gap-1.5 font-medium text-aravalli-700">
                  <FileText className="w-3.5 h-3.5" />
                  Canonical Zero-Drift Report • Updated {formattedDate}
                </span>
                <div className="flex items-center gap-3 no-print">
                  <a
                    href="/api/report"
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-aravalli-700"
                  >
                    Raw Markdown
                  </a>
                  <Link
                    href="/?tab=map"
                    className="underline hover:text-aravalli-700"
                  >
                    Open Interactive Map
                  </Link>
                </div>
              </div>

              <article className="prose prose-stone prose-sm sm:prose-base max-w-none prose-headings:font-serif prose-headings:text-charcoal prose-headings:scroll-mt-24 prose-a:text-aravalli-700 prose-strong:text-charcoal prose-table:text-xs prose-th:bg-sandstone-50 prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2 prose-blockquote:border-aravalli-600 prose-blockquote:bg-aravalli-50/40 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({ children, ...props }) => {
                      const id = nextHeadingId(children);
                      return (
                        <h2 id={id} {...props}>
                          {children}
                        </h2>
                      );
                    },
                    h3: ({ children, ...props }) => {
                      const id = nextHeadingId(children);
                      return (
                        <h3 id={id} {...props}>
                          {children}
                        </h3>
                      );
                    },
                    table: ({ children, ...props }) => (
                      <div className="overflow-x-auto my-4 rounded-xl border border-sandstone-200">
                        <table className="m-0 w-full" {...props}>
                          {children}
                        </table>
                      </div>
                    ),
                  }}
                >
                  {markdown}
                </ReactMarkdown>
              </article>
            </main>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-sandstone-200 p-12 text-center max-w-lg mx-auto shadow-card">
            <FileText className="w-10 h-10 text-charcoal-400 mx-auto mb-3" />
            <h1 className="font-serif text-lg font-semibold text-charcoal">
              Report Unavailable
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
              Unable to load <code className="font-mono">docs/UDAIPUR_FARMHOUSE_REPORT.md</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

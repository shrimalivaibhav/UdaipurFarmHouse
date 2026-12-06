import type { Metadata } from "next";
import { loadComprehensiveReport } from "@/lib/reportLoader";
import StandaloneReportView from "@/components/StandaloneReportView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Udaipur Farmhouse Land Selection — Comprehensive Investment Report",
  description:
    "Source-backed 18-village land selection report for Udaipur, Rajasthan: Top-5 recommendations, UDA 2026 conversion rules, CGWB hydrogeology, ₹1.50 Cr CAPEX & field due-diligence playbook.",
  openGraph: {
    title: "Udaipur Farmhouse Land Selection — Comprehensive Investment Report",
    description:
      "Top-5 villages (Delwara, Karanpur, Barapal, Iswal, Kurabad), 2026 Rajasthan legal framework, May–June water budget & ₹1.50 Cr CAPEX plan.",
    type: "article",
  },
};

export default function ReportPage() {
  const { markdown, lastModified, headings } = loadComprehensiveReport();
  return (
    <StandaloneReportView
      markdown={markdown}
      lastModified={lastModified}
      headings={headings}
    />
  );
}
